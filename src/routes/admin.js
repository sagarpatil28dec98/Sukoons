const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { getDb } = require('../config/db');
const { requireRole } = require('../middleware/auth');
const { verifyCsrf } = require('../middleware/csrf');
const { uploadMaterial } = require('../middleware/upload');
const { slugify, isValidEmail, setFlash, formatBytes, safeJsonParse } = require('../utils/helpers');
const { buildSeo } = require('../utils/seo');

const router = express.Router();

router.get('/', (req, res) => {
  if (req.user && ['super_admin', 'instructor'].includes(req.user.role)) {
    return res.redirect('/admin/dashboard');
  }
  res.redirect('/admin/login');
});

router.use(requireRole('super_admin', 'instructor'));

function adminSeo(title, pagePath) {
  return buildSeo({
    title: `${title} · Admin | Find Sukoons`,
    description: 'Find Sukoons administration portal.',
    path: pagePath,
    noindex: true,
  });
}

router.get('/dashboard', (req, res) => {
  const db = getDb();
  const stats = {
    students: db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'student'`).get().cnt,
    instructors: db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'instructor'`).get().cnt,
    courses: db.prepare(`SELECT COUNT(*) AS cnt FROM courses`).get().cnt,
    grammarTopics: db.prepare(`SELECT COUNT(*) AS cnt FROM grammar_topics`).get().cnt,
    quizzes: db.prepare(`SELECT COUNT(*) AS cnt FROM quizzes`).get().cnt,
    attempts: db.prepare(`SELECT COUNT(*) AS cnt FROM quiz_attempts`).get().cnt,
    bookingsOpen: db.prepare(`SELECT COUNT(*) AS cnt FROM bookings WHERE status IN ('pending', 'confirmed')`).get().cnt,
    newMessages: db.prepare(`SELECT COUNT(*) AS cnt FROM contact_messages WHERE status = 'new'`).get().cnt,
    resources: db.prepare(`SELECT COUNT(*) AS cnt FROM resources`).get().cnt,
    posts: db.prepare(`SELECT COUNT(*) AS cnt FROM blog_posts`).get().cnt,
  };

  const recentBookings = db
    .prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 5')
    .all();
  const recentAttempts = db
    .prepare(
      `SELECT qa.*, q.title AS quiz_title, u.name AS student_name, u.email AS student_email
       FROM quiz_attempts qa
       JOIN quizzes q ON q.id = qa.quiz_id
       LEFT JOIN users u ON u.id = qa.user_id
       ORDER BY qa.created_at DESC
       LIMIT 6`
    )
    .all();

  res.locals.seo = adminSeo('Dashboard', '/admin/dashboard');
  res.render('admin/dashboard', {
    activeAdminNav: 'dashboard',
    stats,
    recentBookings,
    recentAttempts,
  });
});

router.get('/students', (req, res) => {
  const db = getDb();
  const students = db
    .prepare(
      `SELECT u.*,
        (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS course_count,
        (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.status = 'completed') AS completed_lessons,
        (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.user_id = u.id) AS quiz_count,
        (SELECT ROUND(AVG(qa.percentage)) FROM quiz_attempts qa WHERE qa.user_id = u.id) AS avg_score
       FROM users u
       WHERE u.role = 'student'
       ORDER BY u.created_at DESC`
    )
    .all();

  res.locals.seo = adminSeo('Students & Progress', '/admin/students');
  res.render('admin/students', { activeAdminNav: 'students', students });
});

router.post('/students/:id/toggle', requireRole('super_admin'), (req, res) => {
  const db = getDb();
  const student = db.prepare(`SELECT id, is_active, name FROM users WHERE id = ? AND role = 'student'`).get(Number(req.params.id));
  if (!student) {
    setFlash(res, 'error', 'Student not found.');
    return res.redirect('/admin/students');
  }
  const nextActive = student.is_active ? 0 : 1;
  db.prepare(`UPDATE users SET is_active = ?, updated_at = datetime('now') WHERE id = ?`).run(nextActive, student.id);
  setFlash(res, 'success', `${student.name} is now ${nextActive ? 'active' : 'disabled'}.`);
  res.redirect('/admin/students');
});

router.get('/instructors', requireRole('super_admin'), (req, res) => {
  const db = getDb();
  const instructors = db
    .prepare(`SELECT * FROM users WHERE role IN ('instructor', 'super_admin') ORDER BY role ASC, id ASC`)
    .all();
  res.locals.seo = adminSeo('Instructors', '/admin/instructors');
  res.render('admin/instructors', { activeAdminNav: 'instructors', instructors });
});

router.post('/instructors', requireRole('super_admin'), (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const phone = String(req.body.phone || '').trim();
  const specialty = String(req.body.specialty || '').trim();
  const bio = String(req.body.bio || '').trim();
  const role = req.body.role === 'super_admin' ? 'super_admin' : 'instructor';

  if (name.length < 2 || !isValidEmail(email) || password.length < 8) {
    setFlash(res, 'error', 'Valid name, email, and password (8+ chars) are required.');
    return res.redirect('/admin/instructors');
  }

  const db = getDb();
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    setFlash(res, 'error', 'A user with that email already exists.');
    return res.redirect('/admin/instructors');
  }

  db.prepare(
    `INSERT INTO users (name, email, password_hash, role, phone, english_level, bio, specialty, is_active)
     VALUES (?, ?, ?, ?, ?, 'Advanced', ?, ?, 1)`
  ).run(name, email, bcrypt.hashSync(password, 10), role, phone, bio, specialty);

  setFlash(res, 'success', `Added ${role} account for ${name}.`);
  res.redirect('/admin/instructors');
});

router.post('/instructors/:id/toggle', requireRole('super_admin'), (req, res) => {
  const db = getDb();
  const targetId = Number(req.params.id);
  if (targetId === req.user.id) {
    setFlash(res, 'error', 'You cannot deactivate your own active account.');
    return res.redirect('/admin/instructors');
  }
  const user = db.prepare(`SELECT id, name, is_active FROM users WHERE id = ?`).get(targetId);
  if (!user) {
    setFlash(res, 'error', 'Account not found.');
    return res.redirect('/admin/instructors');
  }
  db.prepare(`UPDATE users SET is_active = ? WHERE id = ?`).run(user.is_active ? 0 : 1, user.id);
  setFlash(res, 'success', `Updated status for ${user.name}.`);
  res.redirect('/admin/instructors');
});

router.get('/courses', (req, res) => {
  const db = getDb();
  const courses = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolled_count
       FROM courses c
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all()
    .map((c) => ({
      ...c,
      syllabus: safeJsonParse(c.syllabus_json, []),
      outcomes: safeJsonParse(c.outcomes_json, []),
    }));
  res.locals.seo = adminSeo('Manage Courses', '/admin/courses');
  res.render('admin/courses', { activeAdminNav: 'courses', courses });
});

router.post('/courses', (req, res) => {
  const id = req.body.id ? Number(req.body.id) : null;
  const title = String(req.body.title || '').trim();
  const slug = slugify(req.body.slug || title);
  const category = String(req.body.category || 'English Learning').trim();
  const level = String(req.body.level || 'Beginner').trim();
  const duration_weeks = Math.max(1, Number(req.body.duration_weeks) || 4);
  const sessions_count = Math.max(1, Number(req.body.sessions_count) || 8);
  const summary = String(req.body.summary || '').trim();
  const description = String(req.body.description || '').trim();
  const syllabus = String(req.body.syllabus_lines || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const outcomes = String(req.body.outcomes_lines || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const is_published = req.body.is_published === '1' ? 1 : 0;

  if (!title || !slug || !summary) {
    setFlash(res, 'error', 'Title, slug, and summary are required.');
    return res.redirect('/admin/courses');
  }

  const db = getDb();
  if (id) {
    db.prepare(
      `UPDATE courses SET slug = ?, title = ?, category = ?, level = ?, duration_weeks = ?, sessions_count = ?, summary = ?, description = ?, syllabus_json = ?, outcomes_json = ?, is_published = ?
       WHERE id = ?`
    ).run(slug, title, category, level, duration_weeks, sessions_count, summary, description || summary, JSON.stringify(syllabus), JSON.stringify(outcomes), is_published, id);
    setFlash(res, 'success', `Updated course "${title}".`);
  } else {
    db.prepare(
      `INSERT INTO courses (slug, title, category, level, duration_weeks, sessions_count, summary, description, syllabus_json, outcomes_json, is_published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 99)`
    ).run(slug, title, category, level, duration_weeks, sessions_count, summary, description || summary, JSON.stringify(syllabus), JSON.stringify(outcomes), is_published);
    setFlash(res, 'success', `Created course "${title}".`);
  }
  res.redirect('/admin/courses');
});

router.post('/courses/:id/delete', requireRole('super_admin'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM courses WHERE id = ?').run(Number(req.params.id));
  setFlash(res, 'success', 'Course deleted.');
  res.redirect('/admin/courses');
});

router.get('/grammar', (req, res) => {
  const db = getDb();
  const topics = db
    .prepare('SELECT * FROM grammar_topics ORDER BY topic_number ASC, id ASC')
    .all()
    .map((t) => ({
      ...t,
      rules: safeJsonParse(t.rules_json, []),
    }));
  const editTopic = req.query.edit
    ? db.prepare('SELECT * FROM grammar_topics WHERE id = ?').get(Number(req.query.edit))
    : null;

  res.locals.seo = adminSeo('Manage Grammar Lessons', '/admin/grammar');
  res.render('admin/grammar', {
    activeAdminNav: 'grammar',
    topics,
    editTopic: editTopic
      ? {
          ...editTopic,
          rulesText: safeJsonParse(editTopic.rules_json, []).join('\n'),
          examplesText: safeJsonParse(editTopic.examples_json, [])
            .map((e) => `${e.sentence} | ${e.note}`)
            .join('\n'),
          mistakesText: safeJsonParse(editTopic.mistakes_json, [])
            .map((m) => `${m.wrong} => ${m.right} | ${m.why}`)
            .join('\n'),
        }
      : null,
  });
});

router.post('/grammar', (req, res) => {
  const id = req.body.id ? Number(req.body.id) : null;
  const topic_number = Math.max(1, Number(req.body.topic_number) || 19);
  const title = String(req.body.title || '').trim();
  const slug = slugify(req.body.slug || title);
  const level = ['Beginner', 'Intermediate', 'Advanced'].includes(req.body.level) ? req.body.level : 'Beginner';
  const summary = String(req.body.summary || '').trim();
  const explanation = String(req.body.explanation || '').trim();
  const is_published = req.body.is_published === '1' ? 1 : 0;

  const rules = String(req.body.rules_text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const examples = String(req.body.examples_text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [sentence, note] = line.split('|').map((x) => x.trim());
      return { sentence, note: note || '' };
    });
  const mistakes = String(req.body.mistakes_text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [pair, why] = line.split('|').map((x) => x.trim());
      const [wrong, right] = (pair || '').split('=>').map((x) => x.trim());
      return { wrong: wrong || pair, right: right || '', why: why || '' };
    });

  if (!title || !slug || !summary || !explanation) {
    setFlash(res, 'error', 'Title, summary, and explanation are required.');
    return res.redirect('/admin/grammar');
  }

  const db = getDb();
  if (id) {
    db.prepare(
      `UPDATE grammar_topics
       SET topic_number = ?, slug = ?, title = ?, level = ?, summary = ?, explanation = ?, rules_json = ?, examples_json = ?, mistakes_json = ?, is_published = ?
       WHERE id = ?`
    ).run(
      topic_number,
      slug,
      title,
      level,
      summary,
      explanation,
      JSON.stringify(rules),
      JSON.stringify(examples),
      JSON.stringify(mistakes),
      is_published,
      id
    );
    setFlash(res, 'success', `Updated grammar lesson "${title}".`);
  } else {
    db.prepare(
      `INSERT INTO grammar_topics (topic_number, slug, title, level, summary, explanation, rules_json, examples_json, mistakes_json, exercises_json, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?)`
    ).run(
      topic_number,
      slug,
      title,
      level,
      summary,
      explanation,
      JSON.stringify(rules),
      JSON.stringify(examples),
      JSON.stringify(mistakes),
      is_published
    );
    setFlash(res, 'success', `Added grammar lesson "${title}".`);
  }
  res.redirect('/admin/grammar');
});

router.get('/resources', (req, res) => {
  const db = getDb();
  const resources = db
    .prepare('SELECT * FROM resources ORDER BY id DESC')
    .all()
    .map((r) => ({ ...r, sizeLabel: formatBytes(r.file_size) }));
  res.locals.seo = adminSeo('Study Materials & PDFs', '/admin/resources');
  res.render('admin/resources', { activeAdminNav: 'resources', resources });
});

router.post(
  '/resources',
  (req, res, next) => {
    uploadMaterial.single('file')(req, res, (err) => {
      if (err) {
        setFlash(res, 'error', err.message || 'Upload failed.');
        return res.redirect('/admin/resources');
      }
      next();
    });
  },
  verifyCsrf,
  (req, res) => {
    const title = String(req.body.title || '').trim();
    const category = String(req.body.category || 'PDF Guides').trim();
    const level = String(req.body.level || 'All Levels').trim();
    const description = String(req.body.description || '').trim();

    if (!title || !description || !req.file) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      setFlash(res, 'error', 'Title, description, and a valid PDF/DOCX/TXT file are required.');
      return res.redirect('/admin/resources');
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO resources (title, category, level, description, file_name, file_path, mime_type, file_size, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(
      title,
      category,
      level,
      description,
      req.file.originalname,
      req.file.filename,
      req.file.mimetype,
      req.file.size
    );

    setFlash(res, 'success', `Uploaded "${title}" (${formatBytes(req.file.size)}).`);
    res.redirect('/admin/resources');
  }
);

router.post('/resources/:id/delete', (req, res) => {
  const db = getDb();
  const resItem = db.prepare('SELECT * FROM resources WHERE id = ?').get(Number(req.params.id));
  if (resItem) {
    const filePath = path.resolve(env.UPLOAD_DIR, path.basename(resItem.file_path));
    if (filePath.startsWith(path.resolve(env.UPLOAD_DIR)) && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    db.prepare('DELETE FROM resources WHERE id = ?').run(resItem.id);
    setFlash(res, 'success', 'Resource deleted.');
  }
  res.redirect('/admin/resources');
});

router.get('/quizzes', (req, res) => {
  const db = getDb();
  const quizzes = db
    .prepare(
      `SELECT q.*, COUNT(qq.id) AS question_count
       FROM quizzes q
       LEFT JOIN quiz_questions qq ON qq.quiz_id = q.id
       GROUP BY q.id
       ORDER BY q.id DESC`
    )
    .all();
  const topics = db.prepare('SELECT id, topic_number, title FROM grammar_topics ORDER BY topic_number ASC').all();
  res.locals.seo = adminSeo('Manage Quizzes', '/admin/quizzes');
  res.render('admin/quizzes', { activeAdminNav: 'quizzes', quizzes, topics });
});

router.post('/quizzes', (req, res) => {
  const title = String(req.body.title || '').trim();
  const slug = slugify(req.body.slug || title);
  const quiz_type = ['assessment', 'grammar_topic', 'practice', 'comprehension'].includes(req.body.quiz_type)
    ? req.body.quiz_type
    : 'practice';
  const topic_id = req.body.topic_id ? Number(req.body.topic_id) : null;
  const level = String(req.body.level || 'Beginner').trim();
  const description = String(req.body.description || '').trim();
  const passage_text = String(req.body.passage_text || '').trim();

  if (!title || !slug) {
    setFlash(res, 'error', 'Quiz title is required.');
    return res.redirect('/admin/quizzes');
  }
  const db = getDb();
  db.prepare(
    `INSERT INTO quizzes (slug, title, quiz_type, topic_id, level, description, passage_text, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(slug, title, quiz_type, topic_id, level, description, passage_text);

  setFlash(res, 'success', `Created quiz "${title}". Now add questions to it.`);
  res.redirect('/admin/quizzes');
});

router.get('/quizzes/:id', (req, res, next) => {
  const db = getDb();
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(Number(req.params.id));
  if (!quiz) return next();
  const questions = db
    .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
    .all(quiz.id)
    .map((q) => ({ ...q, options: safeJsonParse(q.options_json, []) }));
  res.locals.seo = adminSeo(`Questions · ${quiz.title}`, `/admin/quizzes/${quiz.id}`);
  res.render('admin/quiz-questions', { activeAdminNav: 'quizzes', quiz, questions });
});

router.post('/quizzes/:id/questions', (req, res, next) => {
  const db = getDb();
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(Number(req.params.id));
  if (!quiz) return next();

  const question_type = ['mcq', 'fill_blank', 'correction'].includes(req.body.question_type)
    ? req.body.question_type
    : 'mcq';
  const prompt = String(req.body.prompt || '').trim();
  const options = String(req.body.options_lines || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const correct_answer = String(req.body.correct_answer || '').trim();
  const explanation = String(req.body.explanation || '').trim();

  if (!prompt || options.length < 2 || !correct_answer || !options.includes(correct_answer)) {
    setFlash(res, 'error', 'Prompt, at least 2 options, and a matching exact Correct Answer are required.');
    return res.redirect(`/admin/quizzes/${quiz.id}`);
  }

  const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM quiz_questions WHERE quiz_id = ?').get(quiz.id).m;
  db.prepare(
    `INSERT INTO quiz_questions (quiz_id, question_type, prompt, options_json, correct_answer, explanation, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(quiz.id, question_type, prompt, JSON.stringify(options), correct_answer, explanation, maxSort + 1);

  setFlash(res, 'success', 'Question added to quiz.');
  res.redirect(`/admin/quizzes/${quiz.id}`);
});

router.post('/questions/:id/delete', (req, res) => {
  const db = getDb();
  const q = db.prepare('SELECT quiz_id FROM quiz_questions WHERE id = ?').get(Number(req.params.id));
  if (q) {
    db.prepare('DELETE FROM quiz_questions WHERE id = ?').run(Number(req.params.id));
    setFlash(res, 'success', 'Question removed.');
    return res.redirect(`/admin/quizzes/${q.quiz_id}`);
  }
  res.redirect('/admin/quizzes');
});

router.get('/results', (req, res) => {
  const db = getDb();
  const attempts = db
    .prepare(
      `SELECT qa.*, q.title AS quiz_title, q.quiz_type, u.name AS student_name, u.email AS student_email
       FROM quiz_attempts qa
       JOIN quizzes q ON q.id = qa.quiz_id
       LEFT JOIN users u ON u.id = qa.user_id
       ORDER BY qa.created_at DESC
       LIMIT 100`
    )
    .all();
  res.locals.seo = adminSeo('Student Test Results', '/admin/results');
  res.render('admin/results', { activeAdminNav: 'results', attempts });
});

router.get('/bookings', (req, res) => {
  const db = getDb();
  const bookings = db.prepare('SELECT * FROM bookings ORDER BY booking_date DESC, id DESC').all();
  res.locals.seo = adminSeo('Consultation Bookings', '/admin/bookings');
  res.render('admin/bookings', { activeAdminNav: 'bookings', bookings });
});

router.post('/bookings/:id/status', (req, res) => {
  const db = getDb();
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(Number(req.params.id));
  if (!booking) {
    setFlash(res, 'error', 'Booking not found.');
    return res.redirect('/admin/bookings');
  }
  const status = ['pending', 'confirmed', 'completed', 'cancelled'].includes(req.body.status)
    ? req.body.status
    : booking.status;
  const coach_notes = String(req.body.coach_notes || '').trim();

  db.prepare('UPDATE bookings SET status = ?, coach_notes = ? WHERE id = ?').run(status, coach_notes, booking.id);
  if (status === 'cancelled' && booking.slot_id) {
    db.prepare('UPDATE availability_slots SET is_available = 1 WHERE id = ?').run(booking.slot_id);
  }
  if (booking.user_id) {
    db.prepare(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'booking')`).run(
      booking.user_id,
      `Booking ${booking.booking_ref} updated to ${status}`,
      coach_notes || `Your consultation on ${booking.booking_date} at ${booking.booking_time} is now ${status}.`
    );
  }

  setFlash(res, 'success', `Updated booking ${booking.booking_ref}.`);
  res.redirect('/admin/bookings');
});

router.get('/availability', (req, res) => {
  const db = getDb();
  const slots = db
    .prepare(
      `SELECT a.*, u.name AS instructor_name
       FROM availability_slots a
       LEFT JOIN users u ON u.id = a.instructor_id
       ORDER BY a.slot_date ASC, a.id ASC`
    )
    .all();
  const instructors = db.prepare(`SELECT id, name FROM users WHERE role IN ('instructor', 'super_admin') AND is_active = 1`).all();
  res.locals.seo = adminSeo('Manage Availability', '/admin/availability');
  res.render('admin/availability', { activeAdminNav: 'availability', slots, instructors });
});

router.post('/availability', (req, res) => {
  const slot_date = String(req.body.slot_date || '').trim();
  const slot_time = String(req.body.slot_time || '').trim();
  const duration_mins = Math.max(15, Number(req.body.duration_mins) || 30);
  const instructor_id = req.body.instructor_id ? Number(req.body.instructor_id) : req.user.id;

  if (!slot_date || !slot_time) {
    setFlash(res, 'error', 'Date and time are required.');
    return res.redirect('/admin/availability');
  }
  const db = getDb();
  db.prepare(
    `INSERT OR IGNORE INTO availability_slots (instructor_id, slot_date, slot_time, duration_mins, is_available)
     VALUES (?, ?, ?, ?, 1)`
  ).run(instructor_id, slot_date, slot_time, duration_mins);

  setFlash(res, 'success', `Added availability slot for ${slot_date} at ${slot_time}.`);
  res.redirect('/admin/availability');
});

router.post('/availability/:id/delete', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM availability_slots WHERE id = ?').run(Number(req.params.id));
  setFlash(res, 'success', 'Availability slot removed.');
  res.redirect('/admin/availability');
});

router.get('/blog', (req, res) => {
  const db = getDb();
  const posts = db.prepare('SELECT * FROM blog_posts ORDER BY published_at DESC, id DESC').all();
  const editPost = req.query.edit
    ? db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(Number(req.query.edit))
    : null;
  res.locals.seo = adminSeo('Manage Blog Articles', '/admin/blog');
  res.render('admin/blog', { activeAdminNav: 'blog', posts, editPost });
});

router.post('/blog', (req, res) => {
  const id = req.body.id ? Number(req.body.id) : null;
  const title = String(req.body.title || '').trim();
  const slug = slugify(req.body.slug || title);
  const category = String(req.body.category || 'Communication Skills').trim();
  const read_time = String(req.body.read_time || '4 Mins').trim();
  const excerpt = String(req.body.excerpt || '').trim();
  const content = String(req.body.content || '').trim();
  const is_published = req.body.is_published === '1' ? 1 : 0;

  if (!title || !slug || !excerpt || !content) {
    setFlash(res, 'error', 'Title, excerpt, and article content are required.');
    return res.redirect('/admin/blog');
  }

  const db = getDb();
  if (id) {
    db.prepare(
      `UPDATE blog_posts SET slug = ?, title = ?, category = ?, read_time = ?, excerpt = ?, content = ?, is_published = ?
       WHERE id = ?`
    ).run(slug, title, category, read_time, excerpt, content, is_published, id);
    setFlash(res, 'success', `Updated article "${title}".`);
  } else {
    db.prepare(
      `INSERT INTO blog_posts (slug, title, category, read_time, excerpt, content, author_name, is_published, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, date('now'))`
    ).run(slug, title, category, read_time, excerpt, content, req.user.name, is_published);
    setFlash(res, 'success', `Published article "${title}".`);
  }
  res.redirect('/admin/blog');
});

router.post('/blog/:id/delete', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM blog_posts WHERE id = ?').run(Number(req.params.id));
  setFlash(res, 'success', 'Blog post deleted.');
  res.redirect('/admin/blog');
});

router.get('/testimonials', (req, res) => {
  const db = getDb();
  const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY id DESC').all();
  res.locals.seo = adminSeo('Manage Testimonials', '/admin/testimonials');
  res.render('admin/testimonials', { activeAdminNav: 'testimonials', testimonials });
});

router.post('/testimonials', (req, res) => {
  const student_name = String(req.body.student_name || '').trim();
  const role_or_city = String(req.body.role_or_city || '').trim();
  const course_taken = String(req.body.course_taken || '').trim();
  const quote = String(req.body.quote || '').trim();
  const rating = Math.min(5, Math.max(1, Number(req.body.rating) || 5));
  const is_verified = req.body.is_verified === '1' ? 1 : 0;
  const is_published = req.body.is_published === '1' ? 1 : 0;

  if (!student_name || !quote) {
    setFlash(res, 'error', 'Student name and genuine quote are required.');
    return res.redirect('/admin/testimonials');
  }
  const db = getDb();
  db.prepare(
    `INSERT INTO testimonials (student_name, role_or_city, course_taken, quote, rating, is_verified, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(student_name, role_or_city, course_taken, quote, rating, is_verified, is_published);

  setFlash(res, 'success', 'Verified testimonial saved.');
  res.redirect('/admin/testimonials');
});

router.post('/testimonials/:id/toggle', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT id, is_published FROM testimonials WHERE id = ?').get(Number(req.params.id));
  if (item) {
    db.prepare('UPDATE testimonials SET is_published = ? WHERE id = ?').run(item.is_published ? 0 : 1, item.id);
    setFlash(res, 'success', 'Testimonial visibility updated.');
  }
  res.redirect('/admin/testimonials');
});

router.post('/testimonials/:id/delete', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(Number(req.params.id));
  setFlash(res, 'success', 'Testimonial deleted.');
  res.redirect('/admin/testimonials');
});

router.get('/announcements', (req, res) => {
  const db = getDb();
  const announcements = db
    .prepare(
      `SELECT n.*, u.name AS target_name
       FROM notifications n
       LEFT JOIN users u ON u.id = n.user_id
       ORDER BY n.created_at DESC
       LIMIT 50`
    )
    .all();
  const students = db.prepare(`SELECT id, name, email FROM users WHERE role = 'student' ORDER BY name ASC`).all();
  res.locals.seo = adminSeo('Announcements', '/admin/announcements');
  res.render('admin/announcements', { activeAdminNav: 'announcements', announcements, students });
});

router.post('/announcements', (req, res) => {
  const title = String(req.body.title || '').trim();
  const message = String(req.body.message || '').trim();
  const target_user_id = req.body.target_user_id ? Number(req.body.target_user_id) : null;

  if (!title || !message) {
    setFlash(res, 'error', 'Title and announcement message are required.');
    return res.redirect('/admin/announcements');
  }
  const db = getDb();
  db.prepare(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'announcement')`).run(
    target_user_id,
    title,
    message
  );
  setFlash(res, 'success', target_user_id ? 'Direct notification sent.' : 'Announcement broadcast to all students.');
  res.redirect('/admin/announcements');
});

router.get('/messages', (req, res) => {
  const db = getDb();
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  res.locals.seo = adminSeo('Contact Inquiries', '/admin/messages');
  res.render('admin/messages', { activeAdminNav: 'messages', messages });
});

router.post('/messages/:id/status', (req, res) => {
  const status = ['new', 'replied', 'archived'].includes(req.body.status) ? req.body.status : 'replied';
  const db = getDb();
  db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  setFlash(res, 'success', 'Message status updated.');
  res.redirect('/admin/messages');
});

router.get('/settings', requireRole('super_admin'), (req, res) => {
  res.locals.seo = adminSeo('Website Content Settings', '/admin/settings');
  res.render('admin/settings', { activeAdminNav: 'settings' });
});

router.post('/settings', requireRole('super_admin'), (req, res) => {
  const allowedKeys = [
    'site_name',
    'site_tagline',
    'hero_kicker',
    'hero_title',
    'hero_lede',
    'contact_phone',
    'contact_email_primary',
    'contact_email_secondary',
    'whatsapp_url',
    'business_hours',
    'business_mode',
    'announcement_banner',
  ];

  const db = getDb();
  const upsert = db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  for (const key of allowedKeys) {
    if (key in req.body) {
      upsert.run(key, String(req.body[key] || '').trim());
    }
  }
  setFlash(res, 'success', 'Website settings updated.');
  res.redirect('/admin/settings');
});

module.exports = router;
