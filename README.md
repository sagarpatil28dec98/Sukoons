# Find Sukoons — English Grammar, Spoken English & Consultation Platform

Full-stack web application built for **Find Sukoons** (`findsukoons`), transforming the original 4-page coaching site (`https://findsukoon.com/`) into a complete English Grammar Learning, Spoken English, Practice Assessment, Student Portal, and Admin/Instructor Management Platform.

## Technology Stack

- **Backend:** Node.js (`v23.5+`), Express `4.21`, EJS Server-Side Rendering (for SEO-first HTML, fast FCP, and zero client hydration lag)
- **Database:** SQLite via built-in `node:sqlite` (`WAL` mode + foreign keys)
- **Security:** `bcryptjs` password hashing, SHA-256 hashed `HttpOnly; SameSite=Lax` session cookies, HMAC-signed double-submit CSRF tokens, parameterized SQL queries, rate limiting, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `Content-Security-Policy`, and `multer@2` validated file uploads.

---

## Setup Instructions

```bash
cd /Users/sagarpatil/Downloads/findsukoons
cp .env.example .env
npm install
npm run seed
npm start
```

Open `http://localhost:3000`.

### Default Seeded Accounts (Change in `.env` before production)

| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@findsukoons.com` | `Admin@FindSukoons2026!` | `/admin/login` |
| **Instructor** | `coach@findsukoons.com` | `Coach@FindSukoons2026!` | `/admin/login` |
| **Student** | `student@findsukoons.com` | `Student@FindSukoons2026!` | `/login` |

---

## Updated Sitemap

### Public Website
- `/` — Home (Hero, Grammar Intro, Course Categories, Why Choose Find Sukoons, 4-Step Process, Benefits, Verified Testimonials, Assessment & Consultation CTAs, Featured Articles)
- `/about` — About Us (Mission, Vision, Audio-First Methodology, Team Profiles)
- `/english-grammar` — 18-Topic Grammar Curriculum Overview (Level filter + student completion badges)
- `/english-grammar/:slug` — All 18 Topics (`parts-of-speech` through `common-grammar-mistakes`) with rules, examples, wrong-vs-right comparisons, interactive exercise checker, and topic quiz
- `/spoken-english` — Spoken English & Fluency Guide (Conversation, Pronunciation, Fluency, Vocabulary, Sentence Formation, Daily Routine)
- `/courses` & `/courses/:slug` — 6 Courses (`beginner-english`, `intermediate-english`, `advanced-english`, `spoken-english`, `business-english`, `interview-preparation`)
- `/resources` & `/resources/:id/download` — Free Study Materials & Real Downloadable PDFs
- `/assessment` — Free 12-Question English Grammar & Fluency Assessment
- `/practice` & `/practice/:slug` — Practice Quizzes (MCQs, Fill-in-the-blanks, Sentence Correction, Reading Comprehension)
- `/blog` & `/blog/:slug` — 12 Articles (preserving all 8 original `findsukoon.com` posts + 4 new grammar/vocabulary/interview guides)
- `/consultation` — 1-on-1 Consultation Booking (type, live slot picker, validation, double-booking prevention, confirmation ref + WhatsApp)
- `/contact` — Validated Contact Form + Phone (`+91 9274057203`), Emails (`info@findsukoon.com`, `tryfindsukoon@gmail.com`), WhatsApp, Hours
- `/faq` — Accessible FAQ Accordions + `FAQPage` JSON-LD
- `/privacy-policy`, `/terms-and-conditions`, `/refund-policy`, `/cancellation-policy`
- `/robots.txt`, `/sitemap.xml` (dynamically generated)

### Student Portal (`/login`, `/register`, `/student/*`)
- `/student/dashboard` — Welcome, completion %, completed/pending lessons, enrolled courses, recent test scores, upcoming booking, next lesson, notifications
- `/student/courses` — Enrolled courses & one-click free enrollment
- `/student/lessons` — 18-topic completion tracker
- `/student/history` — Quiz & assessment attempt history
- `/student/resources` — Downloadable study PDFs
- `/student/bookings` — Booking history & cancellation
- `/student/notifications` — Announcements & booking updates
- `/student/profile` — Profile editor & password management

### Admin & Instructor Portal (`/admin/login`, `/admin/*`)
- `/admin/dashboard` — Operations KPIs
- `/admin/students` — Student progress & account status toggle (`super_admin`)
- `/admin/instructors` — Staff management (`super_admin`)
- `/admin/courses` — Create/update/delete courses
- `/admin/grammar` — Add/edit grammar lessons, rules, examples & wrong-vs-right comparisons
- `/admin/resources` — Upload/delete PDF, DOCX, and TXT study materials
- `/admin/quizzes` & `/admin/quizzes/:id` — Create quizzes and manage MCQ/fill-in-blank/correction questions
- `/admin/results` — Student test results
- `/admin/bookings` & `/admin/availability` — Manage bookings, coach notes & open time slots
- `/admin/blog` — Create/edit/publish blog articles
- `/admin/testimonials` — Publish verified learner testimonials
- `/admin/announcements` — Broadcast or targeted student notifications
- `/admin/messages` — Contact inquiry triage
- `/admin/settings` — Edit site name, hero copy, contact channels & banner (`super_admin`)

---

## Database Structure (`src/db/schema.sql`)

17 relational SQLite tables: `users`, `sessions`, `courses`, `enrollments`, `grammar_topics`, `lesson_progress`, `quizzes`, `quiz_questions`, `quiz_attempts`, `resources`, `availability_slots`, `bookings`, `blog_posts`, `testimonials`, `notifications`, `contact_messages`, `site_settings`.

---

## JSON API Endpoints (`src/routes/api.js`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check returning service status and grammar topic count |
| `GET` | `/api/courses` | List published courses |
| `GET` | `/api/grammar` | List all 18 published grammar topics |
| `GET` | `/api/availability?date=YYYY-MM-DD` | List open consultation slots |
| `POST` | `/api/grammar/:slug/check-exercise` | Validate an interactive lesson exercise answer (`x-csrf-token` required) |

---

## Testing

Run the automated end-to-end test suite:

```bash
npm test
```

The test suite spins up the server with an isolated temporary SQLite database and verifies all 19 public routes, all 18 grammar topic pages, PDF downloads, CSRF enforcement, contact/booking validation + slot locking, assessment scoring, exercise API, student registration/progress, and `student` vs `instructor` vs `super_admin` RBAC + file upload.

---

## Deployment Instructions

1. Provision a Node.js `v22+` / `v23+` host (e.g., Hostinger KVM VPS, Render, Railway, or Fly.io) behind an HTTPS reverse proxy (Nginx / Caddy).
2. Set `NODE_ENV=production`, a strong random `SESSION_SECRET`, your production `SITE_URL=https://findsukoons.com`, and strong admin/instructor passwords in `.env`.
3. Persist `./data` and `./uploads` on durable disk volume storage.
4. Run `npm ci --omit=dev && npm run seed && npm start` (managed by `pm2` or `systemd`).
