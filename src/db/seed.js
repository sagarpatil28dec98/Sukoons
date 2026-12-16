const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { getDb } = require('../config/db');
const { GRAMMAR_TOPICS } = require('./seedGrammar');
const {
  COURSES,
  getLiveBlogSeed,
  PRACTICE_QUIZZES,
  RESOURCE_DEFINITIONS,
  SITE_SETTINGS_DEFAULTS,
} = require('./seedContent');
const { buildSimplePdf } = require('./pdfBuilder');

function seedDatabase() {
  const db = getDb();

  // 1. Seed default role users if not present
  const existingUsers = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
  if (existingUsers === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone, english_level, learning_goal, bio, specialty, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    insertUser.run(
      'Find Sukoons Admin',
      env.ADMIN_DEFAULT_EMAIL,
      bcrypt.hashSync(env.ADMIN_DEFAULT_PASSWORD, 10),
      'super_admin',
      '+91 9274057203',
      'Advanced',
      'Platform administration and curriculum oversight',
      'Academic operations and curriculum lead at Find Sukoons.',
      'Curriculum Architecture & Platform Management'
    );

    insertUser.run(
      'Find Sukoons Coaching Lead',
      env.INSTRUCTOR_DEFAULT_EMAIL,
      bcrypt.hashSync(env.INSTRUCTOR_DEFAULT_PASSWORD, 10),
      'instructor',
      '+91 9274057203',
      'Advanced',
      '1-on-1 spoken English and communication coaching',
      'Leads live 30-minute audio coaching sessions focused on spoken fluency, grammar clarity, vocal pace, and interview readiness.',
      'Spoken Fluency, Grammar Clarity & Interview Preparation'
    );

    insertUser.run(
      'Demo Learner',
      env.STUDENT_DEFAULT_EMAIL,
      bcrypt.hashSync(env.STUDENT_DEFAULT_PASSWORD, 10),
      'student',
      '+91 9000000000',
      'Beginner',
      'Improve daily spoken English and prepare for job interviews',
      'Learner exploring grammar foundations and 1-on-1 audio coaching.',
      ''
    );
  }

  // 2. Seed Site Settings
  const upsertSetting = db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO NOTHING
  `);
  for (const [key, val] of Object.entries(SITE_SETTINGS_DEFAULTS)) {
    upsertSetting.run(key, val);
  }

  // 3. Seed Courses
  const existingCourses = db.prepare('SELECT COUNT(*) AS cnt FROM courses').get().cnt;
  if (existingCourses === 0) {
    const insertCourse = db.prepare(`
      INSERT INTO courses (slug, title, category, level, duration_weeks, sessions_count, summary, description, syllabus_json, outcomes_json, is_published, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    COURSES.forEach((c, idx) => {
      insertCourse.run(
        c.slug,
        c.title,
        c.category,
        c.level,
        c.duration_weeks,
        c.sessions_count,
        c.summary,
        c.description,
        JSON.stringify(c.syllabus),
        JSON.stringify(c.outcomes),
        idx + 1
      );
    });
  }

  // 4. Seed 18 Grammar Topics + per-topic quizzes
  const existingTopics = db.prepare('SELECT COUNT(*) AS cnt FROM grammar_topics').get().cnt;
  if (existingTopics === 0) {
    const insertTopic = db.prepare(`
      INSERT INTO grammar_topics (topic_number, slug, title, level, summary, explanation, rules_json, examples_json, mistakes_json, exercises_json, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    const insertQuiz = db.prepare(`
      INSERT INTO quizzes (slug, title, quiz_type, topic_id, level, description, time_limit_mins, is_published)
      VALUES (?, ?, 'grammar_topic', ?, ?, ?, 5, 1)
    `);
    const insertQuestion = db.prepare(`
      INSERT INTO quiz_questions (quiz_id, question_type, prompt, options_json, correct_answer, explanation, sort_order)
      VALUES (?, 'mcq', ?, ?, ?, ?, ?)
    `);

    for (const t of GRAMMAR_TOPICS) {
      const res = insertTopic.run(
        t.topic_number,
        t.slug,
        t.title,
        t.level,
        t.summary,
        t.explanation,
        JSON.stringify(t.rules),
        JSON.stringify(t.examples),
        JSON.stringify(t.mistakes),
        JSON.stringify(t.exercises)
      );
      const topicId = Number(res.lastInsertRowid);
      const quizRes = insertQuiz.run(
        `grammar-${t.slug}`,
        `${t.title} — Practice Quiz`,
        topicId,
        t.level,
        `Test your understanding of ${t.title} with ${t.questions.length} beginner-friendly questions and explanations.`
      );
      const quizId = Number(quizRes.lastInsertRowid);
      t.questions.forEach((q, qIdx) => {
        insertQuestion.run(
          quizId,
          q.prompt,
          JSON.stringify(q.options),
          q.correct_answer,
          q.explanation,
          qIdx + 1
        );
      });
    }
  }

  // 5. Seed Assessment, Practice & Reading Comprehension Quizzes
  const existingPractice = db.prepare(`SELECT COUNT(*) AS cnt FROM quizzes WHERE quiz_type != 'grammar_topic'`).get().cnt;
  if (existingPractice === 0) {
    const insertQuiz = db.prepare(`
      INSERT INTO quizzes (slug, title, quiz_type, topic_id, level, description, passage_text, time_limit_mins, is_published)
      VALUES (?, ?, ?, NULL, ?, ?, ?, ?, 1)
    `);
    const insertQuestion = db.prepare(`
      INSERT INTO quiz_questions (quiz_id, question_type, prompt, options_json, correct_answer, explanation, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const qz of PRACTICE_QUIZZES) {
      const res = insertQuiz.run(
        qz.slug,
        qz.title,
        qz.quiz_type,
        qz.level,
        qz.description,
        qz.passage_text || '',
        qz.time_limit_mins
      );
      const quizId = Number(res.lastInsertRowid);
      qz.questions.forEach((q, idx) => {
        insertQuestion.run(
          quizId,
          q.question_type,
          q.prompt,
          JSON.stringify(q.options),
          q.correct_answer,
          q.explanation,
          idx + 1
        );
      });
    }
  }

  // 6. Seed Blog Posts (all 8 existing + 4 grammar/vocab/interview posts)
  const existingPosts = db.prepare('SELECT COUNT(*) AS cnt FROM blog_posts').get().cnt;
  if (existingPosts === 0) {
    const insertPost = db.prepare(`
      INSERT INTO blog_posts (slug, title, category, read_time, excerpt, content, author_name, is_published, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    for (const p of getLiveBlogSeed()) {
      insertPost.run(
        p.slug,
        p.title,
        p.category,
        p.read_time,
        p.excerpt,
        p.content,
        p.author_name,
        p.published_at
      );
    }
  }

  // 7. Seed Free Learning Resources (Real generated PDFs on disk)
  const existingResources = db.prepare('SELECT COUNT(*) AS cnt FROM resources').get().cnt;
  if (existingResources === 0) {
    fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
    const insertResource = db.prepare(`
      INSERT INTO resources (title, category, level, description, file_name, file_path, mime_type, file_size, is_published)
      VALUES (?, ?, ?, ?, ?, ?, 'application/pdf', ?, 1)
    `);
    for (const r of RESOURCE_DEFINITIONS) {
      const pdfBuf = buildSimplePdf(r.pdf);
      const destPath = path.join(env.UPLOAD_DIR, r.file_name);
      fs.writeFileSync(destPath, pdfBuf);
      insertResource.run(
        r.title,
        r.category,
        r.level,
        r.description,
        r.file_name,
        r.file_name,
        pdfBuf.length
      );
    }
  }

  // 8. Seed Availability Slots for the next 14 days
  const existingSlots = db.prepare('SELECT COUNT(*) AS cnt FROM availability_slots').get().cnt;
  if (existingSlots === 0) {
    const coach = db.prepare(`SELECT id FROM users WHERE role = 'instructor' LIMIT 1`).get();
    const instructorId = coach ? coach.id : null;
    const insertSlot = db.prepare(`
      INSERT OR IGNORE INTO availability_slots (instructor_id, slot_date, slot_time, duration_mins, is_available)
      VALUES (?, ?, ?, 30, 1)
    `);
    const times = ['10:00 AM', '11:30 AM', '04:00 PM', '06:00 PM', '07:30 PM'];
    const today = new Date();
    for (let d = 1; d <= 14; d++) {
      const dt = new Date(today.getTime() + d * 86400000);
      if (dt.getDay() === 0) continue; // skip Sundays
      const isoDate = dt.toISOString().slice(0, 10);
      for (const t of times) {
        insertSlot.run(instructorId, isoDate, t);
      }
    }
  }

  // 9. Seed Demo Enrollment & Welcome Notification for the demo student
  const demoStudent = db.prepare(`SELECT id FROM users WHERE email = ?`).get(env.STUDENT_DEFAULT_EMAIL);
  if (demoStudent) {
    const firstCourse = db.prepare(`SELECT id FROM courses WHERE slug = 'beginner-english'`).get();
    if (firstCourse) {
      db.prepare(`INSERT OR IGNORE INTO enrollments (user_id, course_id, status) VALUES (?, ?, 'active')`).run(
        demoStudent.id,
        firstCourse.id
      );
    }
    const notifCount = db.prepare(`SELECT COUNT(*) AS cnt FROM notifications WHERE user_id IS NULL OR user_id = ?`).get(demoStudent.id).cnt;
    if (notifCount === 0) {
      db.prepare(`
        INSERT INTO notifications (user_id, title, message, type)
        VALUES (NULL, ?, ?, 'announcement')
      `).run(
        'Welcome to the Find Sukoons Learning Portal',
        'Start with the Free Grammar Assessment to find your current level, then explore all 18 grammar lessons or book a 1-on-1 audio session.'
      );
    }
  }
}

if (require.main === module) {
  seedDatabase();
  console.log('Seed completed for Find Sukoons database at:', env.DB_PATH);
}

module.exports = { seedDatabase };
