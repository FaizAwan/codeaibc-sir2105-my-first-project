# SabakShelf — SaaS (Flask + PostgreSQL)

## Overview
SabakShelf is a school learning platform: chapters, videos, PDFs and quizzes for Class 3 to 7, now with a real backend.
Roles: **superadmin** (manages schools and users), **teacher**, **student**.

## Tech
- Python Flask + Flask-SQLAlchemy, session auth, hashed passwords (werkzeug).
- PostgreSQL (reads `DATABASE_URL`); falls back to SQLite locally if the variable is missing.
- Static landing page (`index.html`) and static demo app (`app.html`) kept for the in-editor preview.

## Folder structure
- `app.py` — models, seed, all routes
- `schema.sql`, `seed.sql` — PostgreSQL schema and sample rows (run on publish)
- `templates/` — Jinja pages (login, dashboard, library, quiz, admin)
- `index.html`, `app.html`, `css/`, `js/` — static front end (preview)

## Setup (local)
1. `pip install -r requirements.txt`
2. Set env vars (see `.env.example`): `SECRET_KEY`, `DATABASE_URL`, `ADMIN_PASSWORD`.
3. `python app.py` → open http://127.0.0.1:5000

## Logins (seeded automatically)
- Super admin: `admin@sabakshelf.com` / `admin123` (change via `ADMIN_PASSWORD` env)
- Teacher: `teacher@demo.school` / `demo123`
- Student: `student@demo.school` / `demo123`

## Routes
- `GET /` landing, `GET|POST /login`, `GET /logout`
- `GET /dashboard` — role-aware overview
- `GET /library?cls=5[&subj=Science]` — subjects and chapters
- `GET|POST /quiz/<chapter_id>` — take quiz, saves attempt
- `GET /admin` — super admin panel (schools, users, attempts)
- `POST /admin/school/add`, `POST /admin/school/<id>/delete`
- `POST /admin/user/add`, `POST /admin/user/<id>/delete`

## Backup
For real deployments, back up PostgreSQL regularly, e.g. `pg_dump $DATABASE_URL > backup.sql` on a schedule.