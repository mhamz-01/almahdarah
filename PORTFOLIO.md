# Al-Mahdrah — Islamic Academy Platform

> A full-stack learning platform for an online Islamic academy: a public marketing site, a student portal, and an admin panel, all in one Next.js app. It includes an AI pipeline that turns uncaptioned YouTube lectures into reviewed study notes.

**Role:** Sole full-stack developer (design implementation, architecture, database, backend, AI integration, deployment)
**Timeline:** July 2026 – present (built in stages from a landing page to a full LMS)
**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (Postgres + Storage) · Vercel (Functions + Cron) · Google Gemini · OpenAI · Resend · Radix UI · Three.js

---

## At a glance

| Metric | Value |
|---|---|
| TypeScript source | ~30,000 lines |
| UI components | ~150 |
| Pages (public, student, admin) | 27 |
| API route handlers | 47 |
| Database migrations | 32 (versioned SQL) |
| Scheduled jobs | 3 Vercel cron jobs |
| Automated test suites | 5 (Node's built-in test runner, no extra dependencies) |

---

## What the product does

### 1. Public website
- Marketing home page with paid and free courses, faculty, vision, journal and testimonials
- Dynamic pages for each course (`/courses/[slug]`), faculty member (`/faculty/[slug]`) and journal article (`/journal/[slug]`), with a reading-progress bar and table of contents
- **Book a demo** flow (a details form plus a Calendly launcher) and a "join community" lead capture, both stored in Supabase
- **Reviews** that students submit and an admin approves before they appear
- **Wall of Quotes**, managed by the admin, with AI translation and AI-suggested topics
- Light/dark theme, skeleton loading states, lazy sections and reveal animations

### 2. Student portal
- Login with an access-request flow and a self-service **forgot password** flow (emailed 6-digit code)
- **Course player** with YouTube lessons, progress tracking, "Continue learning", and AI lecture notes under each video
- **Attendance and streaks**: "mark me present", weekly streaks, best streak, perfect weeks, attendance %, and badges at 4, 8, 12 and 26 weeks
- **Catch-up system**: a student who misses a class can watch its recording within 7 days and it counts as attended
- **Tasks**: tasks assigned by the admin plus personal tasks, with planning dates, notes and file attachments
- **Kanban board**, reminders, notifications, and email preferences (weekly digest and plan reminders)

### 3. Admin panel
- Dashboard with a "Today's class" card and quick cancel
- **Students**: create accounts, generate passwords, approve access requests, add private notes, send welcome emails, view badges
- **Schedule**: weekly timetable, cancel a single date (with an optional email to students), link recordings to classes by hand
- **Tasks** with direct-to-storage file uploads
- **Lecture notes**: one-click AI note generation, then review, edit and publish
- **Quotes**, review moderation, and lead monitoring

---

## Architecture

```
                ┌───────────────────────────── Vercel ─────────────────────────────┐
 Browser ──────►│ Edge middleware (JWT / session check for /student, /admin)       │
                │        │                                                         │
                │        ▼                                                         │
                │ Next.js App Router                                               │
                │  ├─ (public)  server components, static data + Supabase reads    │
                │  ├─ (student) portal pages                                       │
                │  ├─ (admin)   dashboard pages                                    │
                │  └─ /api/*    47 route handlers (all DB writes go through here)  │
                │                                                                  │
                │ Vercel Cron ─► /api/cron/sync-courses     (daily)                │
                │             ─► /api/cron/plan-reminders   (daily)                │
                │             ─► /api/cron/weekly-digest    (Mondays)              │
                └──────┬───────────────┬──────────────┬───────────────┬────────────┘
                       ▼               ▼              ▼               ▼
              Supabase Postgres  Supabase Storage  Gemini/OpenAI    Resend (email)
              (RLS on, service-  (signed direct    (transcripts,    YouTube RSS
               role access only)  uploads)          notes, quotes)   (course sync)
```

**Key decisions**
- **Route groups** `(public)`, `(student)` and `(admin)` give each area its own layout, theme and loading skeletons while sharing one codebase and one deploy.
- **All database access goes through server code with the service role.** Row Level Security is on with no public policies, so a leaked public key cannot read student data.
- **Pure logic is kept separate from I/O.** Streak rules, recording matching, task-plan validation and password-reset rules are plain functions, so they can be unit-tested without a database.
- **The schema changes only through versioned SQL migrations** (32 so far), and the code falls back gracefully when a migration hasn't been applied yet.

---

## Problem solving: engineering challenges

### 1. Turning uncaptioned YouTube lectures into study notes
**Problem:** The academy's lectures (Urdu and Arabic, 45–90 minutes) are on YouTube with no captions. The client wanted written notes under each video.

**Constraints found by testing before building:**
- OpenAI's transcription only accepts uploaded audio, and **YouTube blocks servers from downloading audio**. A `yt-dlp` script on a home PC was also stopped by YouTube's bot check, so that approach was dropped.
- Vercel functions had a **60-second limit**, and a 10-minute clip took about 60 seconds to transcribe.
- The YouTube Data API and the watch page refuse server requests, so the server **couldn't even find out how long a video is**.
- Gemini's free tier allows **20 requests per day** and often returns 503 "high demand" errors.

**Solution: a resumable pipeline driven by the browser**
- **Gemini** reads public YouTube URLs directly, so it does the transcription. **OpenAI** writes the structured notes from the transcript.
- The **video length is read in the admin's browser** with a hidden YouTube IFrame player.
- The lecture is split into **20-minute clips**. The browser sends one short request per clip, so no single request comes near the function limit.
- **Progress is saved to the database after each clip.** If the tab closes or the quota runs out, a **Resume** button continues from the next unfinished clip.
- **Bad AI output is never saved.** Answers that are cut off, looping, far too long or blocked are detected and retried instead. Retries are capped (3 attempts, waiting 15/45/90 seconds or Gemini's own `retryDelay`), and a *daily* quota error stops right away instead of wasting requests.
- **Draft and published copies are stored separately**, so an admin can regenerate or edit without changing what students are reading.
- Gemini is called with `fps: 0.1` and low media resolution so the cost is almost entirely audio tokens.

**Results:**
- A 60-minute lecture costs about **$0.17** to process.
- Moving from 5-minute to 20-minute clips cut requests per lecture **from 12 to 3**.
- **21 fault-injection tests**, including 200 random failure schedules, show that a saved clip is never lost or processed twice.

### 2. Uploading files larger than Vercel's 4.5 MB request limit
**Problem:** Task attachments (PDFs, slides, images) failed because Vercel rejects request bodies over about 4.5 MB before the route even runs.

**Solution: direct-to-storage uploads with server-side checks**
1. The browser asks the API for upload slots. The API checks the session, file size and type, then returns **one-time signed upload URLs**.
2. The browser uploads **straight to Supabase Storage**, so the file never passes through the API.
3. When the task is saved, the server **checks each claimed file**: it must exist, be inside the caller's own folder (no `..`, and a strict path whitelist), and still meet the size and type rules. If any check fails, all uploaded files are deleted.

This allows files up to 15 MB, and a forged path can't attach or delete another student's file.

### 3. Auth that runs on the edge without a heavy library
**Problem:** Session checks had to run in Next.js **edge middleware**, which can't use Node's `crypto`, and the project didn't need a full auth provider.

**Solution:**
- Student sessions are **standard HS256 JWTs**, signed and verified with the **Web Crypto API** (`crypto.subtle`), so the same module works in edge middleware and in Node routes. The signature check is constant-time.
- Admin and student sessions use **separate secrets**, so a leaked student secret can't be used to forge an admin session.
- Passwords are hashed with **scrypt** (random salt, `timingSafeEqual`).
- Generated passwords skip look-alike characters (0/O, 1/l/I), because an admin reads them off a screen and a student types them in.
- The client needed admins to be able to see students' passwords again. A copy is kept with **AES-256-GCM** encryption for display only. Login still checks the scrypt hash, so this copy is never used to authenticate.

### 4. Secure password reset
- A 6-digit code that expires after 10 minutes and allows **5 wrong guesses**.
- Codes are stored as an **HMAC keyed with a server secret and bound to the email**, so a leaked table can't be brute-forced offline (a 6-digit code has only a million possibilities).
- **Rate limits** by email (1 per minute, 5 per hour) and by IP address (15 per hour).
- Verifying the code returns a separate **single-use reset token** (stored as a SHA-256 hash) that lasts 15 minutes.
- Covered by its own test suite.

### 5. Fair attendance streaks when the timetable changes
**Problem:** The first streak logic counted every weekday as a class day. When the academy moved to 4 classes a week and started cancelling some dates, students lost streaks for classes that never happened.

**Solution:**
- The weekly target is now **the classes actually held**: timetable rows active that week, minus dates the admin cancelled. A fully cancelled week pauses the streak.
- **Catch-up:** the nightly sync links each new YouTube lesson to the latest held class of that course that has no recording yet. A student who watches the full recording within 7 days is counted as attended, and gets an email reminder 2 days before the deadline.
- Class names are matched to courses with a **token-overlap scorer** (stop words removed, accents stripped). A tie returns *no match* instead of guessing, and the admin can fix a link by hand.
- An admin's "no recording" choice is **saved as an explicit row**, so the automatic matcher doesn't re-link the same video on the next run.
- Recording links are also **worked out when the page loads** (14-day lookback) using the same pure function as the cron job, so students don't have to wait for the nightly sync.
- 22 tests in `test:streak`.

### 6. Course content that syncs itself
- A daily cron job reads each course's **public YouTube playlist RSS feed** (no API key or quota needed) and adds new videos as lessons, oldest first.
- Messy YouTube titles (channel branding, inconsistent "Part/Episode/Class N" formats) are cleaned with a set of regex rules into consistent lesson titles.

### 7. Email that doesn't spam or double-send
- A **weekly progress digest** and **personal plan reminders** (on days each student chooses), sent through Resend.
- Each send is recorded per student per day, so a cron job that runs twice **never sends the same email twice**.
- Students who never signed in or turned emails off are skipped, and the job reports how many were skipped and why.
- A **dry-run mode** previews exactly who would get what before anything is sent.
- A "send me a test email" button builds the email from the student's real data, with a 60-second cooldown.
- PostgREST returns at most 1,000 rows per request, so tables that can grow are **read page by page**.
- All dates use Pakistan time so the "day" matches the students' day.

### 8. AI-assisted content management
- The Wall of Quotes form can **translate Arabic to English** and **suggest a topic and title** with OpenAI. Temperature is 0, the output is forced to JSON, and the response is validated, so bad output becomes a clear error instead of being saved.
- The AI only runs on the server. API keys are never sent to the browser.

---

## Testing and quality
- Tests use **Node's built-in test runner** with a small custom loader for TypeScript and path aliases, so no test framework is added to the project.
- Suites: `test:notes` (AI pipeline fault injection), `test:streak`, `test:plan`, `test:email`, `test:reset`.
- TypeScript strict mode, ESLint (`eslint-config-next`), and a `next build` check before each release.
- I tested third-party APIs against **real lectures before designing the feature** and measured latency, token counts and cost to choose the clip length and models.

---

## What I learned
- **Test the platform limits first.** The function timeout, request body size, API quotas and YouTube's bot blocking shaped the architecture more than the feature list did.
- **Make long jobs resumable.** Saving progress after every step turned a fragile 60-minute job into one that can survive a closed tab or an exhausted quota.
- **Keep rules pure.** Separating "decide" from "do" made streaks, matching and email targeting easy to test and reuse in both cron jobs and page loads.
- **Never trust the client, even for uploads.** Signed URLs move the bytes, but the server still checks every file before saving it.

---

## Screenshots
<!-- Add images here, e.g. ![Home page](./screenshots/home.png) -->
- Public home page
- Student dashboard (streak card)
- Course player with lecture notes
- Admin lecture-notes review dialog
- Admin schedule with per-date cancelling
