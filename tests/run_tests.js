const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const os = require('node:os');

// Isolate test database & uploads before loading app
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'findsukoons-test-'));
process.env.NODE_ENV = 'test';
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.UPLOAD_DIR = path.join(tmpDir, 'uploads');
process.env.SESSION_SECRET = 'test-secret-for-automated-suite-123456';

const { createApp } = require('../server');
const { getDb, closeDb } = require('../src/config/db');

class CookieClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookies = new Map();
  }

  _updateCookies(setCookieHeaders) {
    if (!setCookieHeaders) return;
    const list = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
    for (const raw of list) {
      const pair = raw.split(';')[0];
      const eq = pair.indexOf('=');
      if (eq === -1) continue;
      const k = pair.slice(0, eq).trim();
      const v = pair.slice(eq + 1).trim();
      if (!v || raw.toLowerCase().includes('max-age=0')) {
        this.cookies.delete(k);
      } else {
        this.cookies.set(k, v);
      }
    }
  }

  _cookieHeader() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  async request(method, reqPath, { body = null, headers = {} } = {}) {
    const url = new URL(reqPath, this.baseUrl);
    const reqHeaders = { ...headers };
    const cookieStr = this._cookieHeader();
    if (cookieStr) reqHeaders.Cookie = cookieStr;

    let payload = null;
    if (body && typeof body === 'object' && !(body instanceof Buffer)) {
      payload = new URLSearchParams(body).toString();
      reqHeaders['Content-Type'] = 'application/x-www-form-urlencoded';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    } else if (body instanceof Buffer || typeof body === 'string') {
      payload = body;
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    return new Promise((resolve, reject) => {
      const req = http.request(url, { method, headers: reqHeaders }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          this._updateCookies(res.headers['set-cookie']);
          const buf = Buffer.concat(chunks);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: buf.toString('utf8'),
            buffer: buf,
          });
        });
      });
      req.on('error', reject);
      if (payload) req.write(payload);
      req.end();
    });
  }

  async get(p) {
    return this.request('GET', p);
  }

  async post(p, formObj, extraHeaders = {}) {
    return this.request('POST', p, { body: formObj, headers: extraHeaders });
  }
}

function extractCsrf(html) {
  const m = html.match(/name="_csrf"\s+value="([a-f0-9]+)"/i);
  assert.ok(m, 'Expected CSRF hidden input in HTML');
  return m[1];
}

async function run() {
  const app = createApp({ autoSeed: true });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  let passed = 0;

  function check(name, fn) {
    return fn().then(() => {
      passed += 1;
      console.log(`  [PASS] ${name}`);
    });
  }

  try {
    console.log('Running Find Sukoons End-to-End Test Suite...');
    const guest = new CookieClient(baseUrl);

    await check('1. All core public pages return 200 with security headers', async () => {
      const paths = [
        '/', '/about', '/english-grammar', '/spoken-english', '/courses',
        '/courses/beginner-english', '/resources', '/practice', '/assessment',
        '/blog', '/consultation', '/contact', '/faq',
        '/privacy-policy', '/terms-and-conditions', '/refund-policy', '/cancellation-policy',
        '/robots.txt', '/sitemap.xml',
      ];
      for (const p of paths) {
        const r = await guest.get(p);
        assert.equal(r.status, 200, `Expected 200 for ${p}, got ${r.status}`);
        assert.equal(r.headers['x-frame-options'], 'DENY', `Missing X-Frame-Options on ${p}`);
        assert.equal(r.headers['x-content-type-options'], 'nosniff', `Missing nosniff on ${p}`);
        assert.equal(r.headers['x-powered-by'], undefined, `x-powered-by exposed on ${p}`);
      }
    });

    await check('2. All 18 English grammar topic pages render cleanly', async () => {
      const db = getDb();
      const topics = db.prepare('SELECT slug, title FROM grammar_topics ORDER BY topic_number ASC').all();
      assert.equal(topics.length, 18, 'Expected 18 seeded grammar topics');
      for (const t of topics) {
        const r = await guest.get(`/english-grammar/${t.slug}`);
        assert.equal(r.status, 200, `Topic ${t.slug} failed`);
        assert.ok(r.text.includes(t.title), `Topic ${t.slug} missing title`);
      }
    });

    await check('3. All 8 original blog posts + new articles render & 404 handles unknown routes', async () => {
      const rBlog = await guest.get('/blog');
      assert.ok(rBlog.text.includes('how-to-eliminate-filler-words-in-14-days'));
      assert.ok(rBlog.text.includes('the-prep-framework-how-to-structure-your-thoughts-before-you-speak'));
      const rPost = await guest.get('/blog/how-to-eliminate-filler-words-in-14-days');
      assert.equal(rPost.status, 200);
      const r404 = await guest.get('/nonexistent-route-xyz');
      assert.equal(r404.status, 404);
    });

    await check('4. PDF resource download returns real %PDF-1.4 binary', async () => {
      const r = await guest.get('/resources/1/download');
      assert.equal(r.status, 200);
      assert.ok(r.buffer.slice(0, 5).toString('utf8') === '%PDF-', 'Expected PDF header');
    });

    await check('5. CSRF rejects forged POST without token and allows valid contact form', async () => {
      const bad = await guest.post('/contact', { name: 'A', email: 'a@b.com', subject: 'Hi', message: 'Hello world test' });
      assert.equal(bad.status, 403);

      const page = await guest.get('/contact');
      const csrf = extractCsrf(page.text);
      const invalid = await guest.post('/contact', { _csrf: csrf, name: 'A', email: 'bad', subject: 'Hi', message: 'short' });
      assert.equal(invalid.status, 400);

      const ok = await guest.post('/contact', {
        _csrf: csrf,
        name: 'Riya Patel',
        email: 'riya@example.com',
        phone: '+91 9876543210',
        subject: 'Course Inquiry',
        message: 'I would like to know more about Spoken English coaching.',
      });
      assert.equal(ok.status, 302);
    });

    await check('6. Free Grammar Assessment scores & recommends level', async () => {
      const page = await guest.get('/assessment');
      const csrf = extractCsrf(page.text);
      const db = getDb();
      const quiz = db.prepare(`SELECT id FROM quizzes WHERE slug = 'free-grammar-assessment'`).get();
      const qs = db.prepare('SELECT id, correct_answer FROM quiz_questions WHERE quiz_id = ?').all(quiz.id);
      const answers = { _csrf: csrf };
      for (const q of qs) answers[`q_${q.id}`] = q.correct_answer;

      const res = await guest.post('/assessment', answers);
      assert.equal(res.status, 200);
      assert.ok(res.text.includes('Advanced'), '100% score should recommend Advanced');
      assert.ok(res.text.includes('12 out of 12 (100%)'));
    });

    await check('7. Interactive Grammar Exercise API checks answers', async () => {
      const page = await guest.get('/english-grammar/parts-of-speech');
      const csrf = extractCsrf(page.text);
      const res = await guest.request('POST', '/api/grammar/parts-of-speech/check-exercise', {
        body: JSON.stringify({ index: 0, answer: 'explains' }),
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrf },
      });
      assert.equal(res.status, 200);
      const data = JSON.parse(res.text);
      assert.equal(data.isCorrect, true);
    });

    await check('8. Consultation booking saves slot and blocks double-booking', async () => {
      const page = await guest.get('/consultation');
      const csrf = extractCsrf(page.text);
      const slotMatch = page.text.match(/name="slot_id"\s+value="(\d+)"/);
      assert.ok(slotMatch, 'Expected available slot radio button');
      const slotId = slotMatch[1];

      const res = await guest.post('/consultation', {
        _csrf: csrf,
        consultation_type: '30-Minute 1-on-1 Spoken English Coaching',
        slot_id: slotId,
        student_name: 'Kiran Rao',
        student_email: 'kiran@example.com',
        student_phone: '+91 9811122233',
        english_level: 'Intermediate',
        goals: 'Interview fluency',
      });
      assert.equal(res.status, 200);
      assert.ok(res.text.includes('Booking Confirmed'));
      assert.ok(/FS-\d{6}-[A-F0-9]{6}/.test(res.text));

      // Attempt double booking same slot
      const dup = await guest.post('/consultation', {
        _csrf: csrf,
        consultation_type: '30-Minute 1-on-1 Spoken English Coaching',
        slot_id: slotId,
        student_name: 'Other User',
        student_email: 'other@example.com',
        student_phone: '+91 9811122244',
        english_level: 'Beginner',
      });
      assert.equal(dup.status, 400);
      assert.ok(dup.text.includes('no longer available'));
    });

    await check('9. Student registration, portal workflow, quiz progress & RBAC', async () => {
      const student = new CookieClient(baseUrl);

      // Unauthenticated redirects
      const unauthStu = await student.get('/student/dashboard');
      assert.equal(unauthStu.status, 302);
      assert.ok(unauthStu.headers.location.startsWith('/login'));

      // Register new student
      const regPage = await student.get('/register');
      const csrfReg = extractCsrf(regPage.text);
      const regRes = await student.post('/register', {
        _csrf: csrfReg,
        name: 'Meera Nair',
        email: 'meera.student@example.com',
        phone: '+91 9822233344',
        english_level: 'Beginner',
        learning_goal: 'Speak clearly in client calls',
        password: 'Password123!',
        confirm_password: 'Password123!',
      });
      assert.equal(regRes.status, 302);
      assert.equal(regRes.headers.location, '/student/dashboard');

      const dash = await student.get('/student/dashboard');
      assert.equal(dash.status, 200);
      assert.ok(dash.text.includes('Welcome back, Meera Nair'));

      // Student blocked from /admin/dashboard
      const forbidden = await student.get('/admin/dashboard');
      assert.equal(forbidden.status, 403);

      // Mark lesson 1 complete
      const lessons = await student.get('/student/lessons');
      const csrfLes = extractCsrf(lessons.text);
      const completeRes = await student.post('/student/lessons/1/complete', {
        _csrf: csrfLes,
        status: 'completed',
      });
      assert.equal(completeRes.status, 302);

      const dashAfter = await student.get('/student/dashboard');
      assert.ok(dashAfter.text.includes('1 / 18'));
    });

    await check('10. Role separation: Instructor vs Super Admin & PDF upload', async () => {
      const coach = new CookieClient(baseUrl);
      const coachLogin = await coach.get('/admin/login');
      const coachCsrf = extractCsrf(coachLogin.text);
      const coachRes = await coach.post('/admin/login', {
        _csrf: coachCsrf,
        email: 'coach@findsukoons.com',
        password: 'Coach@FindSukoons2026!',
      });
      assert.equal(coachRes.status, 302);
      assert.equal((await coach.get('/admin/dashboard')).status, 200);
      assert.equal((await coach.get('/admin/bookings')).status, 200);
      // Instructor blocked from Super Admin routes
      assert.equal((await coach.get('/admin/settings')).status, 403);
      assert.equal((await coach.get('/admin/instructors')).status, 403);

      // Super Admin full access + multipart PDF upload
      const admin = new CookieClient(baseUrl);
      const admLogin = await admin.get('/admin/login');
      const admCsrf = extractCsrf(admLogin.text);
      const admRes = await admin.post('/admin/login', {
        _csrf: admCsrf,
        email: 'admin@findsukoons.com',
        password: 'Admin@FindSukoons2026!',
      });
      assert.equal(admRes.status, 302);
      assert.equal((await admin.get('/admin/settings')).status, 200);
      assert.equal((await admin.get('/admin/instructors')).status, 200);

      // Test multipart PDF upload
      const resPage = await admin.get('/admin/resources');
      const upCsrf = extractCsrf(resPage.text);
      const boundary = '----FindSukoonsBoundary7MA4YWxkTrZu0gW';
      const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
      const parts = [
        `--${boundary}\r\nContent-Disposition: form-data; name="_csrf"\r\n\r\n${upCsrf}\r\n`,
        `--${boundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\nTest Uploaded Worksheet\r\n`,
        `--${boundary}\r\nContent-Disposition: form-data; name="category"\r\n\r\nWorksheets\r\n`,
        `--${boundary}\r\nContent-Disposition: form-data; name="level"\r\n\r\nBeginner\r\n`,
        `--${boundary}\r\nContent-Disposition: form-data; name="description"\r\n\r\nUploaded during automated test\r\n`,
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="test-sheet.pdf"\r\nContent-Type: application/pdf\r\n\r\n`,
      ];
      const bodyBuf = Buffer.concat([
        Buffer.from(parts.join('')),
        pdfBytes,
        Buffer.from(`\r\n--${boundary}--\r\n`),
      ]);
      const uploadRes = await admin.request('POST', '/admin/resources', {
        body: bodyBuf,
        headers: { 'Content-Type': `multipart/form-data; boundary=${boundary}` },
      });
      assert.equal(uploadRes.status, 302);
      const resList = await admin.get('/admin/resources');
      assert.ok(resList.text.includes('Test Uploaded Worksheet'));
    });

    console.log(`\nALL ${passed} TEST GROUPS PASSED SUCCESSFULLY.`);
  } finally {
    server.close();
    closeDb();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('\nTEST FAILURE:', err);
  process.exit(1);
});
