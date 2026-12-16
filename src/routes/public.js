const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const env = require('../config/env');
const { getDb } = require('../config/db');
const {
  safeJsonParse,
  isValidEmail,
  isValidPhone,
  generateBookingRef,
  setFlash,
  formatBytes,
} = require('../utils/helpers');
const { buildSeo, organizationSchema } = require('../utils/seo');
const { createRateLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const contactLimiter = createRateLimiter({ max: 15, message: 'Too many form submissions. Please wait a few minutes or message us on WhatsApp.' });

function scoreQuizSubmission(db, quiz, userId, body) {
  const questions = db
    .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
    .all(quiz.id);

  let score = 0;
  const breakdown = questions.map((q) => {
    const selected = String(body[`q_${q.id}`] || '').trim();
    const isCorrect = selected === q.correct_answer;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      prompt: q.prompt,
      selected,
      correctAnswer: q.correct_answer,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const total = questions.length || 1;
  const percentage = Math.round((score / total) * 100);
  let recommendedLevel = 'Beginner';
  if (percentage >= 80) recommendedLevel = 'Advanced';
  else if (percentage >= 45) recommendedLevel = 'Intermediate';

  db.prepare(
    `INSERT INTO quiz_attempts (quiz_id, user_id, score, total_questions, percentage, recommended_level, answers_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(quiz.id, userId || null, score, total, percentage, recommendedLevel, JSON.stringify(breakdown));

  if (userId && quiz.quiz_type === 'assessment') {
    db.prepare(`UPDATE users SET english_level = ?, updated_at = datetime('now') WHERE id = ?`).run(
      recommendedLevel,
      userId
    );
  }

  if (userId && quiz.topic_id) {
    const passed = percentage >= 60 ? 'completed' : 'in_progress';
    const completedAt = passed === 'completed' ? new Date().toISOString() : null;
    db.prepare(
      `INSERT INTO lesson_progress (user_id, topic_id, status, last_score, completed_at, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, topic_id) DO UPDATE SET
         status = CASE WHEN lesson_progress.status = 'completed' OR excluded.status = 'completed' THEN 'completed' ELSE 'in_progress' END,
         last_score = excluded.last_score,
         completed_at = COALESCE(lesson_progress.completed_at, excluded.completed_at),
         updated_at = datetime('now')`
    ).run(userId, quiz.topic_id, passed, percentage, completedAt);
  }

  return { score, total, percentage, recommendedLevel, breakdown };
}

router.get('/', (req, res) => {
  const stitchHome = path.join(process.cwd(), 'stitch-exports', 'homepage.html');
  if (fs.existsSync(stitchHome)) {
    return res.sendFile(stitchHome);
  }
  const db = getDb();
  const courses = db
    .prepare('SELECT * FROM courses WHERE is_published = 1 ORDER BY sort_order ASC LIMIT 6')
    .all();
  const posts = db
    .prepare('SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC, id DESC LIMIT 4')
    .all();
  const totalPosts = db.prepare('SELECT COUNT(*) AS cnt FROM blog_posts WHERE is_published = 1').get().cnt;
  const testimonials = db
    .prepare('SELECT * FROM testimonials WHERE is_published = 1 AND is_verified = 1 ORDER BY id DESC LIMIT 6')
    .all();
  const grammarTopics = db
    .prepare('SELECT id, topic_number, slug, title, level FROM grammar_topics WHERE is_published = 1 ORDER BY topic_number ASC LIMIT 6')
    .all();

  const settings = res.locals.settings;
  res.locals.seo = buildSeo({
    title: `${settings.site_name || 'Find Sukoons'} | English Grammar, Spoken English & 1-on-1 Audio Coaching`,
    description:
      'Find Sukoons is an English Grammar Learning, Spoken English, and 1-on-1 Communication Consultation Platform for students and working professionals.',
    path: '/',
    jsonLd: organizationSchema(settings),
  });

  res.render('public/home', {
    activeNav: 'home',
    courses,
    posts,
    totalPosts,
    testimonials,
    grammarTopics,
  });
});

router.get('/about', (req, res) => {
  const db = getDb();
  const instructors = db
    .prepare(
      `SELECT id, name, role, bio, specialty
       FROM users
       WHERE role IN ('instructor', 'super_admin') AND is_active = 1 AND bio != ''
       ORDER BY CASE WHEN role = 'instructor' THEN 0 ELSE 1 END, id ASC`
    )
    .all();

  res.locals.seo = buildSeo({
    title: `About Us | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Learn about Find Sukoons: our mission, teaching methodology combining 18-topic English grammar clarity with 1-on-1 audio coaching, and coaching team.',
    path: '/about',
  });
  res.render('public/about', { activeNav: 'about', instructors });
});

router.get('/english-grammar', (req, res) => {
  const db = getDb();
  const levelFilter = ['Beginner', 'Intermediate', 'Advanced'].includes(req.query.level)
    ? req.query.level
    : 'All';

  const topics =
    levelFilter === 'All'
      ? db.prepare('SELECT * FROM grammar_topics WHERE is_published = 1 ORDER BY topic_number ASC').all()
      : db
          .prepare('SELECT * FROM grammar_topics WHERE is_published = 1 AND level = ? ORDER BY topic_number ASC')
          .all(levelFilter);

  const progressMap = {};
  if (req.user) {
    const rows = db.prepare('SELECT topic_id, status, last_score FROM lesson_progress WHERE user_id = ?').all(req.user.id);
    for (const r of rows) {
      progressMap[r.topic_id] = r;
    }
  }

  res.locals.seo = buildSeo({
    title: `English Grammar Curriculum (18 Structured Topics) | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Learn all 18 essential English grammar topics from Parts of Speech and Tenses to Active/Passive Voice and Common Mistakes with rules, examples, and quizzes.',
    path: '/english-grammar',
  });

  res.render('public/grammar-index', {
    activeNav: 'grammar',
    topics,
    levelFilter,
    progressMap,
  });
});

router.get('/english-grammar/:slug', (req, res, next) => {
  const db = getDb();
  const topic = db
    .prepare('SELECT * FROM grammar_topics WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);
  if (!topic) return next();

  const quiz = db.prepare('SELECT * FROM quizzes WHERE topic_id = ? AND is_published = 1').get(topic.id);
  const questions = quiz
    ? db
        .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
        .all(quiz.id)
        .map((q) => ({ ...q, options: safeJsonParse(q.options_json, []) }))
    : [];

  const prevTopic = db
    .prepare('SELECT slug, title, topic_number FROM grammar_topics WHERE topic_number < ? AND is_published = 1 ORDER BY topic_number DESC LIMIT 1')
    .get(topic.topic_number);
  const nextTopic = db
    .prepare('SELECT slug, title, topic_number FROM grammar_topics WHERE topic_number > ? AND is_published = 1 ORDER BY topic_number ASC LIMIT 1')
    .get(topic.topic_number);

  let progress = null;
  if (req.user) {
    progress = db
      .prepare('SELECT * FROM lesson_progress WHERE user_id = ? AND topic_id = ?')
      .get(req.user.id, topic.id);
  }

  res.locals.seo = buildSeo({
    title: `${topic.topic_number}. ${topic.title} — English Grammar | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: topic.summary,
    path: `/english-grammar/${topic.slug}`,
  });

  res.render('public/grammar-topic', {
    activeNav: 'grammar',
    topic: {
      ...topic,
      rules: safeJsonParse(topic.rules_json, []),
      examples: safeJsonParse(topic.examples_json, []),
      mistakes: safeJsonParse(topic.mistakes_json, []),
      exercises: safeJsonParse(topic.exercises_json, []),
    },
    quiz,
    questions,
    quizResult: null,
    progress,
    prevTopic,
    nextTopic,
  });
});

router.post('/english-grammar/:slug/quiz', (req, res, next) => {
  const db = getDb();
  const topic = db
    .prepare('SELECT * FROM grammar_topics WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);
  if (!topic) return next();

  const quiz = db.prepare('SELECT * FROM quizzes WHERE topic_id = ? AND is_published = 1').get(topic.id);
  if (!quiz) return next();

  const quizResult = scoreQuizSubmission(db, quiz, req.user ? req.user.id : null, req.body);
  const questions = db
    .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
    .all(quiz.id)
    .map((q) => ({ ...q, options: safeJsonParse(q.options_json, []) }));

  const prevTopic = db
    .prepare('SELECT slug, title, topic_number FROM grammar_topics WHERE topic_number < ? AND is_published = 1 ORDER BY topic_number DESC LIMIT 1')
    .get(topic.topic_number);
  const nextTopic = db
    .prepare('SELECT slug, title, topic_number FROM grammar_topics WHERE topic_number > ? AND is_published = 1 ORDER BY topic_number ASC LIMIT 1')
    .get(topic.topic_number);

  let progress = null;
  if (req.user) {
    progress = db
      .prepare('SELECT * FROM lesson_progress WHERE user_id = ? AND topic_id = ?')
      .get(req.user.id, topic.id);
  }

  res.locals.seo = buildSeo({
    title: `${topic.title} Quiz Results | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: topic.summary,
    path: `/english-grammar/${topic.slug}`,
  });

  res.render('public/grammar-topic', {
    activeNav: 'grammar',
    topic: {
      ...topic,
      rules: safeJsonParse(topic.rules_json, []),
      examples: safeJsonParse(topic.examples_json, []),
      mistakes: safeJsonParse(topic.mistakes_json, []),
      exercises: safeJsonParse(topic.exercises_json, []),
    },
    quiz,
    questions,
    quizResult,
    progress,
    prevTopic,
    nextTopic,
  });
});

router.get('/spoken-english', (req, res) => {
  res.locals.seo = buildSeo({
    title: `Spoken English & Fluency Training | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Improve daily English conversation, pronunciation, fluency, vocabulary, sentence formation, and real-world workplace communication.',
    path: '/spoken-english',
  });
  res.render('public/spoken-english', { activeNav: 'spoken' });
});

router.get('/courses', (req, res) => {
  const db = getDb();
  const levelFilter = req.query.level && req.query.level !== 'All' ? req.query.level : 'All';
  const courses =
    levelFilter === 'All'
      ? db.prepare('SELECT * FROM courses WHERE is_published = 1 ORDER BY sort_order ASC').all()
      : db
          .prepare('SELECT * FROM courses WHERE is_published = 1 AND (level = ? OR level = ?) ORDER BY sort_order ASC')
          .all(levelFilter, 'All Levels');

  let enrolledIds = new Set();
  if (req.user) {
    const rows = db.prepare('SELECT course_id FROM enrollments WHERE user_id = ?').all(req.user.id);
    enrolledIds = new Set(rows.map((r) => r.course_id));
  }

  res.locals.seo = buildSeo({
    title: `English Courses & Coaching Programs | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Explore Beginner, Intermediate, Advanced, Spoken English, Business English, and Interview Preparation programs with syllabus and duration.',
    path: '/courses',
  });

  res.render('public/courses', {
    activeNav: 'courses',
    courses: courses.map((c) => ({
      ...c,
      syllabus: safeJsonParse(c.syllabus_json, []),
      outcomes: safeJsonParse(c.outcomes_json, []),
    })),
    levelFilter,
    enrolledIds,
  });
});

router.get('/courses/:slug', (req, res, next) => {
  const db = getDb();
  const course = db
    .prepare('SELECT * FROM courses WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);
  if (!course) return next();

  let isEnrolled = false;
  if (req.user) {
    const enr = db
      .prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?')
      .get(req.user.id, course.id);
    isEnrolled = Boolean(enr);
  }

  res.locals.seo = buildSeo({
    title: `${course.title} | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: course.summary,
    path: `/courses/${course.slug}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: course.summary,
      provider: {
        '@type': 'Organization',
        name: res.locals.settings.site_name || 'Find Sukoons',
        sameAs: env.SITE_URL,
      },
    },
  });

  res.render('public/course-detail', {
    activeNav: 'courses',
    course: {
      ...course,
      syllabus: safeJsonParse(course.syllabus_json, []),
      outcomes: safeJsonParse(course.outcomes_json, []),
    },
    isEnrolled,
  });
});

router.get('/resources', (req, res) => {
  const db = getDb();
  const categoryFilter = req.query.category && req.query.category !== 'All' ? req.query.category : 'All';
  const resources =
    categoryFilter === 'All'
      ? db.prepare('SELECT * FROM resources WHERE is_published = 1 ORDER BY id ASC').all()
      : db
          .prepare('SELECT * FROM resources WHERE is_published = 1 AND category = ? ORDER BY id ASC')
          .all(categoryFilter);

  const categories = db
    .prepare('SELECT DISTINCT category FROM resources WHERE is_published = 1 ORDER BY category ASC')
    .all()
    .map((r) => r.category);

  res.locals.seo = buildSeo({
    title: `Free English Learning Resources & PDFs | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Download free English grammar notes, vocabulary lists, daily spoken sentences, and practice worksheets.',
    path: '/resources',
  });

  res.render('public/resources', {
    activeNav: 'resources',
    resources: resources.map((r) => ({ ...r, sizeLabel: formatBytes(r.file_size) })),
    categories,
    categoryFilter,
  });
});

router.get('/resources/:id/download', (req, res, next) => {
  const db = getDb();
  const resource = db
    .prepare('SELECT * FROM resources WHERE id = ? AND is_published = 1')
    .get(Number(req.params.id));
  if (!resource) return next();

  const resolved = path.resolve(env.UPLOAD_DIR, path.basename(resource.file_path));
  if (!resolved.startsWith(path.resolve(env.UPLOAD_DIR)) || !fs.existsSync(resolved)) {
    return next();
  }

  db.prepare('UPDATE resources SET download_count = download_count + 1 WHERE id = ?').run(resource.id);
  res.download(resolved, resource.file_name);
});

router.get('/assessment', (req, res) => {
  const db = getDb();
  const quiz = db.prepare(`SELECT * FROM quizzes WHERE slug = 'free-grammar-assessment'`).get();
  const questions = quiz
    ? db
        .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
        .all(quiz.id)
        .map((q) => ({ ...q, options: safeJsonParse(q.options_json, []) }))
    : [];

  res.locals.seo = buildSeo({
    title: `Free English Grammar Assessment | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Take our free 12-question English grammar and fluency assessment to get an instant level recommendation and next lesson plan.',
    path: '/assessment',
  });

  res.render('public/assessment', {
    activeNav: 'practice',
    quiz,
    questions,
    result: null,
  });
});

router.post('/assessment', (req, res, next) => {
  const db = getDb();
  const quiz = db.prepare(`SELECT * FROM quizzes WHERE slug = 'free-grammar-assessment'`).get();
  if (!quiz) return next();

  const result = scoreQuizSubmission(db, quiz, req.user ? req.user.id : null, req.body);
  const questions = db
    .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
    .all(quiz.id)
    .map((q) => ({ ...q, options: safeJsonParse(q.options_json, []) }));

  const courseSlugMap = {
    Beginner: 'beginner-english',
    Intermediate: 'intermediate-english',
    Advanced: 'advanced-english',
  };
  const recommendedCourse = db
    .prepare('SELECT slug, title, summary FROM courses WHERE slug = ?')
    .get(courseSlugMap[result.recommendedLevel] || 'beginner-english');

  res.locals.seo = buildSeo({
    title: `Assessment Result: ${result.recommendedLevel} | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: 'Your Find Sukoons grammar assessment score, level recommendation, and answer explanations.',
    path: '/assessment',
  });

  res.render('public/assessment', {
    activeNav: 'practice',
    quiz,
    questions,
    result,
    recommendedCourse,
  });
});

router.get('/practice', (req, res) => {
  const db = getDb();
  const quizzes = db
    .prepare(
      `SELECT q.*, COUNT(qq.id) AS question_count
       FROM quizzes q
       LEFT JOIN quiz_questions qq ON qq.quiz_id = q.id
       WHERE q.is_published = 1
       GROUP BY q.id
       ORDER BY CASE q.quiz_type
         WHEN 'assessment' THEN 0
         WHEN 'practice' THEN 1
         WHEN 'comprehension' THEN 2
         ELSE 3 END, q.id ASC`
    )
    .all();

  res.locals.seo = buildSeo({
    title: `Practice & English Grammar Tests | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Practice English grammar with MCQs, fill-in-the-blanks, sentence correction drills, and reading comprehension tests.',
    path: '/practice',
  });

  res.render('public/practice', { activeNav: 'practice', quizzes });
});

router.get('/practice/:slug', (req, res, next) => {
  const db = getDb();
  const quiz = db.prepare('SELECT * FROM quizzes WHERE slug = ? AND is_published = 1').get(req.params.slug);
  if (!quiz) return next();
  if (quiz.slug === 'free-grammar-assessment') return res.redirect('/assessment');

  const questions = db
    .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
    .all(quiz.id)
    .map((q) => ({ ...q, options: safeJsonParse(q.options_json, []) }));

  res.locals.seo = buildSeo({
    title: `${quiz.title} | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: quiz.description,
    path: `/practice/${quiz.slug}`,
  });

  res.render('public/quiz-take', {
    activeNav: 'practice',
    quiz,
    questions,
    result: null,
  });
});

router.post('/practice/:slug', (req, res, next) => {
  const db = getDb();
  const quiz = db.prepare('SELECT * FROM quizzes WHERE slug = ? AND is_published = 1').get(req.params.slug);
  if (!quiz) return next();

  const result = scoreQuizSubmission(db, quiz, req.user ? req.user.id : null, req.body);
  const questions = db
    .prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY sort_order ASC, id ASC')
    .all(quiz.id)
    .map((q) => ({ ...q, options: safeJsonParse(q.options_json, []) }));

  res.locals.seo = buildSeo({
    title: `${quiz.title} — Results | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: quiz.description,
    path: `/practice/${quiz.slug}`,
  });

  res.render('public/quiz-take', {
    activeNav: 'practice',
    quiz,
    questions,
    result,
  });
});

router.get('/blog', (req, res) => {
  const db = getDb();
  const categoryFilter = req.query.category && req.query.category !== 'All' ? String(req.query.category) : 'All';
  const searchQuery = String(req.query.q || '').trim();

  let sql = 'SELECT * FROM blog_posts WHERE is_published = 1';
  const params = [];
  if (categoryFilter !== 'All') {
    sql += ' AND category = ?';
    params.push(categoryFilter);
  }
  if (searchQuery) {
    sql += ' AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ?)';
    const like = `%${searchQuery}%`;
    params.push(like, like, like);
  }
  sql += ' ORDER BY published_at DESC, id DESC';

  const posts = db.prepare(sql).all(...params);
  const categories = db
    .prepare('SELECT DISTINCT category FROM blog_posts WHERE is_published = 1 ORDER BY category ASC')
    .all()
    .map((r) => r.category);

  res.locals.seo = buildSeo({
    title: `Blog — Grammar, Spoken English & Communication Guides | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Practical articles on English grammar, spoken fluency, vocabulary upgrades, interview preparation, and active listening.',
    path: '/blog',
  });

  res.render('public/blog', {
    activeNav: 'blog',
    posts,
    categories,
    categoryFilter,
    searchQuery,
  });
});

router.get('/blog/:slug', (req, res, next) => {
  const db = getDb();
  const post = db
    .prepare('SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);
  if (!post) return next();

  const related = db
    .prepare('SELECT slug, title, category, read_time FROM blog_posts WHERE is_published = 1 AND id != ? ORDER BY published_at DESC LIMIT 3')
    .all(post.id);

  res.locals.seo = buildSeo({
    title: `${post.title} | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.published_at,
      author: {
        '@type': 'Organization',
        name: post.author_name,
      },
      publisher: {
        '@type': 'Organization',
        name: res.locals.settings.site_name || 'Find Sukoons',
      },
    },
  });

  res.render('public/blog-post', { activeNav: 'blog', post, related });
});

router.get('/consultation', (req, res) => {
  const db = getDb();
  const todayIso = new Date().toISOString().slice(0, 10);
  const slots = db
    .prepare(
      `SELECT id, slot_date, slot_time, duration_mins
       FROM availability_slots
       WHERE is_available = 1 AND slot_date >= ?
       ORDER BY slot_date ASC, id ASC`
    )
    .all(todayIso);

  res.locals.seo = buildSeo({
    title: `Book a 1-on-1 Consultation Session | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description:
      'Schedule a 1-on-1 English grammar, spoken fluency, or interview preparation consultation with Find Sukoons.',
    path: '/consultation',
  });

  res.render('public/consultation', {
    activeNav: 'consultation',
    slots,
    confirmation: null,
    formErrors: [],
    formData: req.user
      ? {
          student_name: req.user.name,
          student_email: req.user.email,
          student_phone: req.user.phone || '',
          english_level: req.user.english_level || 'Beginner',
          goals: req.user.learning_goal || '',
        }
      : {},
  });
});

router.post('/consultation', contactLimiter, (req, res) => {
  const db = getDb();
  const todayIso = new Date().toISOString().slice(0, 10);

  const consultation_type = String(req.body.consultation_type || '').trim();
  const slot_id = req.body.slot_id ? Number(req.body.slot_id) : null;
  let booking_date = String(req.body.booking_date || '').trim();
  let booking_time = String(req.body.booking_time || '').trim();
  const student_name = String(req.body.student_name || '').trim();
  const student_email = String(req.body.student_email || '').trim().toLowerCase();
  const student_phone = String(req.body.student_phone || '').trim();
  const english_level = ['Beginner', 'Intermediate', 'Advanced'].includes(req.body.english_level)
    ? req.body.english_level
    : 'Beginner';
  const goals = String(req.body.goals || '').trim();

  const errors = [];
  if (!consultation_type) errors.push('Please select a consultation type.');
  if (student_name.length < 2) errors.push('Please enter your full name.');
  if (!isValidEmail(student_email)) errors.push('Please enter a valid email address.');
  if (!isValidPhone(student_phone)) errors.push('Please enter a valid phone / WhatsApp number.');

  let selectedSlot = null;
  if (slot_id) {
    selectedSlot = db
      .prepare('SELECT * FROM availability_slots WHERE id = ? AND is_available = 1 AND slot_date >= ?')
      .get(slot_id, todayIso);
    if (!selectedSlot) {
      errors.push('The selected time slot is no longer available. Please pick another slot.');
    } else {
      booking_date = selectedSlot.slot_date;
      booking_time = selectedSlot.slot_time;
    }
  } else {
    if (!booking_date || booking_date < todayIso) errors.push('Please choose today or a future date.');
    if (!booking_time) errors.push('Please select a preferred time.');
  }

  if (!errors.length) {
    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE booking_date = ? AND booking_time = ? AND status IN ('pending', 'confirmed')`
      )
      .get(booking_date, booking_time);
    if (clash) {
      errors.push('That date and time slot has just been booked. Please choose another available slot.');
    }
  }

  const slots = db
    .prepare(
      `SELECT id, slot_date, slot_time, duration_mins
       FROM availability_slots
       WHERE is_available = 1 AND slot_date >= ?
       ORDER BY slot_date ASC, id ASC`
    )
    .all(todayIso);

  if (errors.length) {
    res.locals.seo = buildSeo({
      title: `Book a 1-on-1 Consultation Session | ${res.locals.settings.site_name || 'Find Sukoons'}`,
      description: 'Book a 1-on-1 audio consultation with Find Sukoons.',
      path: '/consultation',
    });
    return res.status(400).render('public/consultation', {
      activeNav: 'consultation',
      slots,
      confirmation: null,
      formErrors: errors,
      formData: req.body,
    });
  }

  const bookingRef = generateBookingRef();
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `INSERT INTO bookings (booking_ref, user_id, slot_id, consultation_type, booking_date, booking_time, student_name, student_email, student_phone, english_level, goals, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`
    ).run(
      bookingRef,
      req.user ? req.user.id : null,
      selectedSlot ? selectedSlot.id : null,
      consultation_type,
      booking_date,
      booking_time,
      student_name,
      student_email,
      student_phone,
      english_level,
      goals
    );

    if (selectedSlot) {
      db.prepare('UPDATE availability_slots SET is_available = 0 WHERE id = ?').run(selectedSlot.id);
    }

    if (req.user) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES (?, ?, ?, 'booking')`
      ).run(
        req.user.id,
        `Consultation Confirmed (${bookingRef})`,
        `Your ${consultation_type} session is confirmed for ${booking_date} at ${booking_time}.`
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const updatedSlots = db
    .prepare(
      `SELECT id, slot_date, slot_time, duration_mins
       FROM availability_slots
       WHERE is_available = 1 AND slot_date >= ?
       ORDER BY slot_date ASC, id ASC`
    )
    .all(todayIso);

  res.locals.seo = buildSeo({
    title: `Booking Confirmed (${bookingRef}) | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: 'Your 1-on-1 consultation booking confirmation.',
    path: '/consultation',
  });

  res.render('public/consultation', {
    activeNav: 'consultation',
    slots: updatedSlots,
    confirmation: {
      booking_ref: bookingRef,
      consultation_type,
      booking_date,
      booking_time,
      student_name,
      student_email,
      student_phone,
    },
    formErrors: [],
    formData: {},
  });
});

router.get('/contact', (req, res) => {
  res.locals.seo = buildSeo({
    title: `Contact Find Sukoons | Support & Session Inquiries`,
    description:
      'Contact Find Sukoons via our online form, phone (+91 9274057203), email (info@findsukoon.com), or WhatsApp.',
    path: '/contact',
  });
  res.render('public/contact', {
    activeNav: 'contact',
    formErrors: [],
    formData: req.user
      ? { name: req.user.name, email: req.user.email, phone: req.user.phone || '' }
      : {},
  });
});

router.post('/contact', contactLimiter, (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const phone = String(req.body.phone || '').trim();
  const subject = String(req.body.subject || '').trim();
  const message = String(req.body.message || '').trim();

  const errors = [];
  if (name.length < 2) errors.push('Please enter your name.');
  if (!isValidEmail(email)) errors.push('Please enter a valid email address.');
  if (phone && !isValidPhone(phone)) errors.push('Please enter a valid phone number or leave it blank.');
  if (subject.length < 3) errors.push('Please enter a subject.');
  if (message.length < 10) errors.push('Please share a brief message (at least 10 characters).');

  if (errors.length) {
    res.locals.seo = buildSeo({
      title: `Contact Find Sukoons | Support & Session Inquiries`,
      description: 'Contact Find Sukoons.',
      path: '/contact',
    });
    return res.status(400).render('public/contact', {
      activeNav: 'contact',
      formErrors: errors,
      formData: req.body,
    });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO contact_messages (name, email, phone, subject, message)
     VALUES (?, ?, ?, ?, ?)`
  ).run(name, email, phone, subject, message);

  setFlash(res, 'success', 'Thank you! Your message has been received. Our team will respond shortly.');
  res.redirect('/contact');
});

router.get('/faq', (req, res) => {
  const faqs = [
    {
      category: 'Courses & Learning Methods',
      q: 'How does Find Sukoons teach both English grammar and spoken English?',
      a: 'We pair a clear 18-topic grammar curriculum (explanations, rules, incorrect vs. correct comparisons, and quizzes) with live 1-on-1 audio coaching calls where you practice real conversations and get immediate feedback.',
    },
    {
      category: 'Courses & Learning Methods',
      q: 'Why are 1-on-1 coaching sessions audio-only instead of group video classes?',
      a: 'Audio-only sessions remove camera anxiety and classroom distractions. Both you and your coach focus entirely on sentence clarity, grammar accuracy, vocal pace, and active listening.',
    },
    {
      category: 'Session Duration & Schedule',
      q: 'How long is each 1-on-1 consultation or coaching session?',
      a: 'Standard 1-on-1 coaching sessions are 30 minutes long, scheduled between Monday and Saturday (9:00 AM – 8:00 PM IST) based on available slots.',
    },
    {
      category: 'Fees & Plans',
      q: 'Are the grammar lessons, assessment, and PDF resources free?',
      a: 'Yes. All 18 English grammar topic guides, the Free Grammar Assessment, practice quizzes, and downloadable PDF study sheets are free to access. Paid coaching plans apply only to personalized 1-on-1 sessions, and fee details are shared transparently before any paid enrollment.',
    },
    {
      category: 'Refund & Cancellation Policies',
      q: 'Can I reschedule or cancel a booked consultation session?',
      a: 'Yes. You can cancel or request a reschedule at least 12 hours before your scheduled slot through your Student Portal or via WhatsApp/email. See our full Cancellation Policy and Refund Policy pages for complete terms.',
    },
  ];

  res.locals.seo = buildSeo({
    title: `Frequently Asked Questions | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: 'Answers about Find Sukoons courses, fees, 30-minute session duration, learning methods, and refund/cancellation policies.',
    path: '/faq',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  });

  res.render('public/faq', { activeNav: 'faq', faqs });
});

const LEGAL_PAGES = {
  '/privacy-policy': {
    title: 'Privacy Policy',
    updated: 'December 14, 2026',
    intro: 'Find Sukoons respects your privacy and handles learner information responsibly.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you register a student account, submit a contact form, take a grammar assessment, or book a 1-on-1 consultation, we collect only the details you provide: your name, email address, phone/WhatsApp number, English learning level, and session goals.',
      },
      {
        heading: '2. How We Use Your Information',
        body: 'We use your data strictly to provide grammar lessons, track your learning progress and quiz scores, confirm or manage consultation bookings, and respond to support inquiries. We never sell or rent learner contact details to third parties.',
      },
      {
        heading: '3. Cookies & Session Security',
        body: 'We use essential HttpOnly session and CSRF security cookies to keep your login and form submissions secure. No third-party ad tracking cookies are used on this platform.',
      },
      {
        heading: '4. Your Rights & Contact',
        body: 'You may request an update or deletion of your account information at any time by emailing info@findsukoon.com or calling +91 9274057203.',
      },
    ],
  },
  '/terms-and-conditions': {
    title: 'Terms and Conditions',
    updated: 'December 14, 2026',
    intro: 'By accessing Find Sukoons, you agree to these educational platform terms.',
    sections: [
      {
        heading: '1. Educational Purpose',
        body: 'Find Sukoons provides English grammar instruction, spoken communication coaching, and educational materials. Coaching sessions are strictly professional, educational, and platonic.',
      },
      {
        heading: '2. Account Responsibility',
        body: 'Learners are responsible for keeping their login credentials confidential and providing accurate contact information for consultation bookings.',
      },
      {
        heading: '3. Intellectual Property',
        body: 'Lesson guides, worksheets, quizzes, and downloadable PDFs are provided for personal educational use and may not be redistributed commercially without written permission.',
      },
      {
        heading: '4. Respectful Conduct',
        body: 'Harassment, abusive language, or misuse of coaching slots or platform forms may result in immediate account suspension.',
      },
    ],
  },
  '/refund-policy': {
    title: 'Refund Policy',
    updated: 'December 14, 2026',
    intro: 'Clear and fair guidelines for any paid 1-on-1 coaching package or session.',
    sections: [
      {
        heading: '1. Free Platform Features',
        body: 'Grammar lessons, practice quizzes, the level assessment, and downloadable study PDFs are offered free of charge and require no payment.',
      },
      {
        heading: '2. Paid Session Refunds',
        body: 'If you have purchased a paid coaching session or multi-session plan and request a refund before attending your first paid session—or if Find Sukoons cancels a session without rescheduling—a full refund for unused sessions is processed within 5–7 business days.',
      },
      {
        heading: '3. Completed Sessions',
        body: 'Sessions that have already been delivered are non-refundable. Partially used multi-session packages are refunded pro-rata for remaining unused sessions when requested within 14 days of purchase.',
      },
      {
        heading: '4. How to Request a Refund',
        body: 'Email info@findsukoon.com with your booking reference and registered email address to initiate a review.',
      },
    ],
  },
  '/cancellation-policy': {
    title: 'Cancellation Policy',
    updated: 'December 14, 2026',
    intro: 'Simple rules for rescheduling or cancelling a booked 1-on-1 consultation.',
    sections: [
      {
        heading: '1. Notice Window (12 Hours)',
        body: 'Learners may cancel or reschedule a confirmed 1-on-1 consultation at least 12 hours prior to the scheduled start time without penalty.',
      },
      {
        heading: '2. Late Cancellations & No-Shows',
        body: 'Cancellations made less than 12 hours before the session, or missed calls without prior notice, may count as a consumed slot because the coach reserves that 30-minute window exclusively for you.',
      },
      {
        heading: '3. How to Cancel or Reschedule',
        body: 'Signed-in students can cancel directly from the Student Portal (My Bookings), or message +91 9274057203 on WhatsApp with your booking reference code.',
      },
    ],
  },
};

for (const [routePath, page] of Object.entries(LEGAL_PAGES)) {
  router.get(routePath, (req, res) => {
    res.locals.seo = buildSeo({
      title: `${page.title} | ${res.locals.settings.site_name || 'Find Sukoons'}`,
      description: page.intro,
      path: routePath,
    });
    res.render('public/legal', { activeNav: '', page });
  });
}

router.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/',
      'Disallow: /student',
      'Disallow: /student/',
      '',
      `Sitemap: ${env.SITE_URL}/sitemap.xml`,
    ].join('\n')
  );
});

router.get('/sitemap.xml', (req, res) => {
  const db = getDb();
  const staticPaths = [
    { loc: '/', priority: '1.0', changefreq: 'weekly' },
    { loc: '/about', priority: '0.8', changefreq: 'monthly' },
    { loc: '/english-grammar', priority: '0.9', changefreq: 'weekly' },
    { loc: '/spoken-english', priority: '0.9', changefreq: 'monthly' },
    { loc: '/courses', priority: '0.9', changefreq: 'weekly' },
    { loc: '/resources', priority: '0.8', changefreq: 'weekly' },
    { loc: '/practice', priority: '0.8', changefreq: 'weekly' },
    { loc: '/assessment', priority: '0.9', changefreq: 'monthly' },
    { loc: '/blog', priority: '0.8', changefreq: 'weekly' },
    { loc: '/consultation', priority: '0.9', changefreq: 'daily' },
    { loc: '/contact', priority: '0.7', changefreq: 'monthly' },
    { loc: '/faq', priority: '0.7', changefreq: 'monthly' },
    { loc: '/privacy-policy', priority: '0.4', changefreq: 'yearly' },
    { loc: '/terms-and-conditions', priority: '0.4', changefreq: 'yearly' },
    { loc: '/refund-policy', priority: '0.4', changefreq: 'yearly' },
    { loc: '/cancellation-policy', priority: '0.4', changefreq: 'yearly' },
  ];

  const courses = db.prepare('SELECT slug FROM courses WHERE is_published = 1').all();
  const topics = db.prepare('SELECT slug FROM grammar_topics WHERE is_published = 1').all();
  const posts = db.prepare('SELECT slug, published_at FROM blog_posts WHERE is_published = 1').all();

  const urls = [
    ...staticPaths.map((u) => ({
      loc: `${env.SITE_URL}${u.loc}`,
      lastmod: new Date().toISOString().slice(0, 10),
      changefreq: u.changefreq,
      priority: u.priority,
    })),
    ...courses.map((c) => ({
      loc: `${env.SITE_URL}/courses/${c.slug}`,
      lastmod: new Date().toISOString().slice(0, 10),
      changefreq: 'monthly',
      priority: '0.8',
    })),
    ...topics.map((t) => ({
      loc: `${env.SITE_URL}/english-grammar/${t.slug}`,
      lastmod: new Date().toISOString().slice(0, 10),
      changefreq: 'monthly',
      priority: '0.8',
    })),
    ...posts.map((p) => ({
      loc: `${env.SITE_URL}/blog/${p.slug}`,
      lastmod: p.published_at || new Date().toISOString().slice(0, 10),
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    ),
    '</urlset>',
  ].join('\n');

  res.type('application/xml');
  res.send(xml);
});

module.exports = router;
