# CareerPath: India's Student Career Navigator (MVP)

React + Vite + Tailwind frontend, Flask + MySQL backend. English, Hindi and Gujarati.

**Included:** registration/login (JWT, hashed passwords), career explorer with search and filters (10th, 12th, Science, Commerce, Arts, Diploma, ITI, Defence, Aviation, Merchant Navy), career details, government jobs, exams, colleges, scholarships, rule-based AI Advisor (optional AI summary with an API key), student dashboard, profile editing, saved careers, admin dashboard (manage content, view students), light/dark theme, toasts, skeleton loaders.
**Not included yet (next steps):** Three.js 3D hero, Material UI, saved exams/colleges, deployment to Vercel/Render (guide below).

## 1. Prerequisites (Windows)
Node.js 20+, Python 3.10+, MySQL 8 + MySQL Workbench, VS Code.

## 2. Database
1. Open MySQL Workbench, connect, open `database/scripts/create_database.sql`, and run it (lightning icon).
2. Tables are created automatically when the backend starts.

## 3. Backend (CMD)
```
cd CareerPath\backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
Open `.env` and put your MySQL password in `DATABASE_URL`. If your password has special characters like `@`, URL-encode them (`@` becomes `%40`).
Leave `DATABASE_URL=` empty to use a local SQLite file instead.
```
python -m seed.seed
python run.py
```
Test: open http://localhost:5000/api/health, you should see `{"status":"ok"}`.
Run tests: `python -m unittest discover -s tests -t .`
Seed admin login: `admin@careerpath.local` / `ChangeMe123!`. Change it in `.env` (ADMIN_EMAIL / ADMIN_PASSWORD) before seeding anything public.

## 4. Frontend (a second CMD window)
```
cd CareerPath\frontend
npm install
copy .env.example .env
npm run dev
```
Open http://localhost:5173.

## 5. Deploy
**Database:** create a hosted MySQL (e.g. Aiven, Railway, PlanetScale-compatible) and copy its connection URL.
**Backend on Render:** New Web Service, root directory `backend`, build `pip install -r requirements.txt`, start `gunicorn run:app`. Environment variables: `SECRET_KEY`, `JWT_SECRET_KEY`, `DATABASE_URL`, `CORS_ORIGINS` (your Vercel URL), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, optional `ANTHROPIC_API_KEY`. Seed once from the Render shell: `python -m seed.seed`.
**Frontend on Vercel:** root directory `frontend`, framework Vite, environment variable `VITE_API_URL=https://YOUR-RENDER-APP.onrender.com/api`.

## 6. Content accuracy
Seed data is general guidance with official links. It deliberately avoids exact ages, dates and fees. Verify and update everything from the Admin Dashboard using official notifications, and fill in `notification_year`.

## API summary
`/api/auth/register|login`, `/api/user/profile`, `/api/careers[/id|/categories|/after-10th|/after-12th]`, `/api/government-jobs[/id]`, `/api/exams`, `/api/colleges`, `/api/scholarships`, `/api/ai/recommendations`, `/api/saved-careers`, `/api/admin/*`.
