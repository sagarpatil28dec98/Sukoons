const express = require('express');
const { getDb } = require('../config/db');
const { safeJsonParse } = require('../utils/helpers');

const router = express.Router();

router.get('/health', (req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS topics FROM grammar_topics').get();
  res.json({ ok: true, service: 'findsukoons', grammarTopics: row.topics, timestamp: new Date().toISOString() });
});

router.get('/courses', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT id, slug, title, category, level, duration_weeks, sessions_count, summary FROM courses WHERE is_published = 1 ORDER BY sort_order ASC').all();
  res.json({ courses: rows });
});

router.get('/grammar', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT id, topic_number, slug, title, level, summary FROM grammar_topics WHERE is_published = 1 ORDER BY topic_number ASC').all();
  res.json({ topics: rows });
});

router.get('/availability', (req, res) => {
  const db = getDb();
  const todayIso = new Date().toISOString().slice(0, 10);
  const dateFilter = req.query.date ? String(req.query.date) : null;
  const rows = dateFilter
    ? db
        .prepare('SELECT id, slot_date, slot_time, duration_mins FROM availability_slots WHERE is_available = 1 AND slot_date = ? ORDER BY id ASC')
        .all(dateFilter)
    : db
        .prepare('SELECT id, slot_date, slot_time, duration_mins FROM availability_slots WHERE is_available = 1 AND slot_date >= ? ORDER BY slot_date ASC, id ASC')
        .all(todayIso);
  res.json({ slots: rows });
});

router.post('/grammar/:slug/check-exercise', (req, res) => {
  const db = getDb();
  const topic = db.prepare('SELECT exercises_json FROM grammar_topics WHERE slug = ? AND is_published = 1').get(req.params.slug);
  if (!topic) return res.status(404).json({ error: 'Topic not found' });

  const exercises = safeJsonParse(topic.exercises_json, []);
  const idx = Number(req.body.index);
  const userAnswer = String(req.body.answer || '').trim();
  const ex = exercises[idx];
  if (!ex) return res.status(400).json({ error: 'Invalid exercise index' });

  const normalize = (s) => s.toLowerCase().replace(/[.!?]+$/g, '').replace(/\s+/g, ' ').trim();
  const isCorrect = normalize(userAnswer) === normalize(ex.answer);
  res.json({
    isCorrect,
    expected: ex.answer,
    hint: ex.hint,
  });
});

module.exports = router;
