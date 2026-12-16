const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { isValidPhone, setFlash, safeJsonParse, formatBytes } = require('../utils/helpers');
const { buildSeo } = require('../utils/seo');

const router = express.Router();
router.use(requireAuth);

router.get('/dashboard', (req, res) => {
  if (req.user.role === 'super_admin' || req.user.role === 'instructor') {
    return res.redirect('/admin/dashboard');
  }

  const db = getDb();
  const userId = req.user.id;

  const enrolledCourses = db
    .prepare(
      `SELECT c.*, e.status AS enrollment_status, e.enrolled_at
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       WHERE e.user_id = ?
       ORDER BY e.enrolled_at DESC`
    )
    .all(userId);

  const allTopics = db
    .prepare('SELECT id, topic_number, slug, title, level FROM grammar_topics WHERE is_published = 1 ORDER BY topic_number ASC')
    .all();

  const progressRows = db
    .prepare('SELECT * FROM lesson_progress WHERE user_id = ?')
    .all(userId);
  const progressMap = new Map(progressRows.map((p) => [p.topic_id, p]));

  const completedTopics = allTopics.filter((t) => {
    const p = progressMap.get(t.id);
    return p && p.status === 'completed';
  });
  const pendingTopics = allTopics.filter((t) => {
    const p = progressMap.get(t.id);
    return !p || p.status !== 'completed';
  });

  const completionPct = allTopics.length ? Math.round((completedTopics.length / allTopics.length) * 100) : 0;
  const recommendedNextLesson = pendingTopics.length ? pendingTopics[0] : allTopics[0] || null;

  const recentAttempts = db
    .prepare(
      `SELECT qa.*, q.title AS quiz_title, q.slug AS quiz_slug, q.quiz_type
       FROM quiz_attempts qa
       JOIN quizzes q ON q.id = qa.quiz_id
       WHERE qa.user_id = ?
       ORDER BY qa.created_at DESC
       LIMIT 5`
    )
    .all(userId);

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingBooking = db
    .prepare(
      `SELECT * FROM bookings
       WHERE (user_id = ? OR student_email = ?)
         AND status IN ('pending', 'confirmed')
         AND booking_date >= ?
       ORDER BY booking_date ASC, id ASC
       LIMIT 1`
    )
    .get(userId, req.user.email, todayIso);

  const notifications = db
    .prepare(
      `SELECT * FROM notifications
       WHERE user_id = ? OR user_id IS NULL
       ORDER BY created_at DESC
       LIMIT 4`
    )
    .all(userId);

  res.locals.seo = buildSeo({
    title: `Student Dashboard | ${res.locals.settings.site_name || 'Find Sukoons'}`,
    description: 'Your personal Find Sukoons learning progress, courses, quizzes, and bookings.',
    path: '/student/dashboard',
    noindex: true,
  });

  res.render('student/dashboard', {
    activeStudentNav: 'dashboard',
    enrolledCourses,
    completionPct,
    completedCount: completedTopics.length,
    pendingCount: pendingTopics.length,
    totalTopicsCount: allTopics.length,
    recentAttempts,
    upcomingBooking,
    recommendedNextLesson,
    notifications,
  });
});

router.get('/courses', (req, res) => {
  const db = getDb();
  const enrolledCourses = db
    .prepare(
      `SELECT c.*, e.status AS enrollment_status, e.enrolled_at
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       WHERE e.user_id = ?
       ORDER BY e.enrolled_at DESC`
    )
    .all(req.user.id);
  const enrolledSet = new Set(enrolledCourses.map((c) => c.id));

  const availableCourses = db
    .prepare('SELECT * FROM courses WHERE is_published = 1 ORDER BY sort_order ASC')
    .all()
    .filter((c) => !enrolledSet.has(c.id));

  res.locals.seo = buildSeo({
    title: `My Courses | Student Portal`,
    description: 'Manage your enrolled Find Sukoons courses.',
    path: '/student/courses',
    noindex: true,
  });

  res.render('student/courses', {
    activeStudentNav: 'courses',
    enrolledCourses: enrolledCourses.map((c) => ({ ...c, syllabus: safeJsonParse(c.syllabus_json, []) })),
    availableCourses,
  });
});

router.post('/courses/:id/enroll', (req, res) => {
  const db = getDb();
  const course = db.prepare('SELECT id, title FROM courses WHERE id = ? AND is_published = 1').get(Number(req.params.id));
  if (!course) {
    setFlash(res, 'error', 'Course not found.');
    return res.redirect('/courses');
  }

  db.prepare('INSERT OR IGNORE INTO enrollments (user_id, course_id, status) VALUES (?, ?, ?)').run(
    req.user.id,
    course.id,
    'active'
  );
  db.prepare(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'progress')`).run(
    req.user.id,
    `Enrolled in ${course.title}`,
    `You have enrolled in ${course.title}. Start working through the grammar curriculum and book a 1-on-1 audio session anytime.`
  );

  setFlash(res, 'success', `Enrolled in "${course.title}"!`);
  res.redirect('/student/courses');
});

router.get('/lessons', (req, res) => {
  const db = getDb();
  const topics = db
    .prepare('SELECT * FROM grammar_topics WHERE is_published = 1 ORDER BY topic_number ASC')
    .all();
  const progressRows = db.prepare('SELECT * FROM lesson_progress WHERE user_id = ?').all(req.user.id);
  const progressMap = {};
  for (const r of progressRows) progressMap[r.topic_id] = r;

  res.locals.seo = buildSeo({
    title: `My Grammar Lessons | Student Portal`,
    description: 'Track your progress across all 18 English grammar lessons.',
    path: '/student/lessons',
    noindex: true,
  });

  res.render('student/lessons', {
    activeStudentNav: 'lessons',
    topics,
    progressMap,
  });
});

router.post('/lessons/:topicId/complete', (req, res) => {
  const db = getDb();
  const topic = db.prepare('SELECT id, slug, title FROM grammar_topics WHERE id = ?').get(Number(req.params.topicId));
  if (!topic) {
    setFlash(res, 'error', 'Lesson not found.');
    return res.redirect('/student/lessons');
  }

  const nextStatus = req.body.status === 'in_progress' ? 'in_progress' : 'completed';
  const completedAt = nextStatus === 'completed' ? new Date().toISOString() : null;

  db.prepare(
    `INSERT INTO lesson_progress (user_id, topic_id, status, completed_at, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, topic_id) DO UPDATE SET
       status = excluded.status,
       completed_at = CASE WHEN excluded.status = 'completed' THEN COALESCE(lesson_progress.completed_at, excluded.completed_at) ELSE NULL END,
       updated_at = datetime('now')`
  ).run(req.user.id, topic.id, nextStatus, completedAt);

  setFlash(
    res,
    'success',
    nextStatus === 'completed'
      ? `Marked "${topic.title}" as completed.`
      : `Marked "${topic.title}" as pending review.`
  );
  const back = req.body.redirect_to === 'lesson' ? `/english-grammar/${topic.slug}` : '/student/lessons';
  res.redirect(back);
});

router.get('/history', (req, res) => {
  const db = getDb();
  const attempts = db
    .prepare(
      `SELECT qa.*, q.title AS quiz_title, q.slug AS quiz_slug, q.quiz_type
       FROM quiz_attempts qa
       JOIN quizzes q ON q.id = qa.quiz_id
       WHERE qa.user_id = ?
       ORDER BY qa.created_at DESC`
    )
    .all(req.user.id);

  res.locals.seo = buildSeo({
    title: `Quiz & Assessment History | Student Portal`,
    description: 'View your past English grammar quiz and assessment scores.',
    path: '/student/history',
    noindex: true,
  });

  res.render('student/history', {
    activeStudentNav: 'history',
    attempts,
  });
});

router.get('/resources', (req, res) => {
  const db = getDb();
  const resources = db
    .prepare('SELECT * FROM resources WHERE is_published = 1 ORDER BY id ASC')
    .all()
    .map((r) => ({ ...r, sizeLabel: formatBytes(r.file_size) }));

  res.locals.seo = buildSeo({
    title: `Study Materials & PDFs | Student Portal`,
    description: 'Download study notes, worksheets, and vocabulary lists.',
    path: '/student/resources',
    noindex: true,
  });

  res.render('student/resources', {
    activeStudentNav: 'resources',
    resources,
  });
});

router.get('/bookings', (req, res) => {
  const db = getDb();
  const bookings = db
    .prepare(
      `SELECT * FROM bookings
       WHERE user_id = ? OR student_email = ?
       ORDER BY booking_date DESC, id DESC`
    )
    .all(req.user.id, req.user.email);

  res.locals.seo = buildSeo({
    title: `My Consultation Bookings | Student Portal`,
    description: 'View and manage your 1-on-1 coaching session bookings.',
    path: '/student/bookings',
    noindex: true,
  });

  res.render('student/bookings', {
    activeStudentNav: 'bookings',
    bookings,
  });
});

router.post('/bookings/:id/cancel', (req, res) => {
  const db = getDb();
  const booking = db
    .prepare('SELECT * FROM bookings WHERE id = ? AND (user_id = ? OR student_email = ?)')
    .get(Number(req.params.id), req.user.id, req.user.email);

  if (!booking) {
    setFlash(res, 'error', 'Booking not found.');
    return res.redirect('/student/bookings');
  }
  if (booking.status === 'completed' || booking.status === 'cancelled') {
    setFlash(res, 'error', 'This booking cannot be cancelled.');
    return res.redirect('/student/bookings');
  }

  db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(booking.id);
  if (booking.slot_id) {
    db.prepare('UPDATE availability_slots SET is_available = 1 WHERE id = ?').run(booking.slot_id);
  }
  setFlash(res, 'success', `Booking ${booking.booking_ref} has been cancelled.`);
  res.redirect('/student/bookings');
});

router.get('/notifications', (req, res) => {
  const db = getDb();
  const notifications = db
    .prepare(
      `SELECT * FROM notifications
       WHERE user_id = ? OR user_id IS NULL
       ORDER BY created_at DESC`
    )
    .all(req.user.id);

  res.locals.seo = buildSeo({
    title: `Notifications & Announcements | Student Portal`,
    description: 'View updates from Find Sukoons.',
    path: '/student/notifications',
    noindex: true,
  });

  res.render('student/notifications', {
    activeStudentNav: 'notifications',
    notifications,
  });
});

router.post('/notifications/read-all', (req, res) => {
  const db = getDb();
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
  setFlash(res, 'success', 'Notifications marked as read.');
  res.redirect('/student/notifications');
});

router.get('/profile', (req, res) => {
  res.locals.seo = buildSeo({
    title: `My Profile & Password | Student Portal`,
    description: 'Manage your student profile and password.',
    path: '/student/profile',
    noindex: true,
  });
  res.render('student/profile', {
    activeStudentNav: 'profile',
  });
});

router.post('/profile', (req, res) => {
  const name = String(req.body.name || '').trim();
  const phone = String(req.body.phone || '').trim();
  const english_level = ['Beginner', 'Intermediate', 'Advanced'].includes(req.body.english_level)
    ? req.body.english_level
    : req.user.english_level;
  const learning_goal = String(req.body.learning_goal || '').trim();

  if (name.length < 2) {
    setFlash(res, 'error', 'Name must be at least 2 characters.');
    return res.redirect('/student/profile');
  }
  if (phone && !isValidPhone(phone)) {
    setFlash(res, 'error', 'Please enter a valid phone number.');
    return res.redirect('/student/profile');
  }

  const db = getDb();
  db.prepare(
    `UPDATE users SET name = ?, phone = ?, english_level = ?, learning_goal = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(name, phone, english_level, learning_goal, req.user.id);

  setFlash(res, 'success', 'Profile updated successfully.');
  res.redirect('/student/profile');
});

router.post('/password', (req, res) => {
  const currentPassword = String(req.body.current_password || '');
  const newPassword = String(req.body.new_password || '');
  const confirmPassword = String(req.body.confirm_password || '');

  if (newPassword.length < 8) {
    setFlash(res, 'error', 'New password must be at least 8 characters.');
    return res.redirect('/student/profile');
  }
  if (newPassword !== confirmPassword) {
    setFlash(res, 'error', 'New passwords do not match.');
    return res.redirect('/student/profile');
  }

  const db = getDb();
  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
    setFlash(res, 'error', 'Your current password is incorrect.');
    return res.redirect('/student/profile');
  }

  db.prepare(`UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`).run(
    bcrypt.hashSync(newPassword, 10),
    req.user.id
  );
  setFlash(res, 'success', 'Password updated successfully.');
  res.redirect('/student/profile');
});

module.exports = router;
