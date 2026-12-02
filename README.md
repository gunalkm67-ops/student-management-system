# Student Management System

A full-stack app to manage student records. Anyone can view, search and add students; only an Admin (holding a secret access key) can edit or delete them. The key is validated by the Python backend, so hiding buttons in React is not the only protection.

## Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend | React 18 (Vite), functional components + hooks |
| Backend | Python, FastAPI, psycopg2 |
| Database | PostgreSQL (Neon / Supabase) |
| Hosting | Vercel (frontend), Render (backend) |

## Project Structure

```
backend/    FastAPI app (main.py), tests, requirements.txt, .env.example
frontend/   React app (src/components, src/api.js)
database/   schema.sql
```

## Run Locally

### 1. Database
Create a free PostgreSQL database on Neon or Supabase, then run `database/schema.sql` in its SQL editor. Copy the connection string.

### 2. Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example student.env     # then fill in DATABASE_URL and ADMIN_KEY
uvicorn main:app --reload --port 8000
```
Interactive API docs: http://localhost:8000/docs

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:8000
npm run dev
```
Open http://localhost:5173.

### Tests
```bash
cd backend
ADMIN_KEY=test DATABASE_URL=<your db url> pytest
```

## Admin Access

- The admin key is stored only in the backend environment variable `ADMIN_KEY`.
- In the UI, type the key into "Admin access key" and click **Enable admin**. The frontend verifies it via `POST /api/admin/verify`, keeps it in memory only (lost on refresh) and sends it in the `X-Admin-Key` header on edit/delete calls.
- The backend checks the header on every `PUT` and `DELETE` (constant-time comparison): `401` if missing, `403` if wrong.

## API Endpoints

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| GET | `/api/students?search=` | List students, optional name search | – |
| GET | `/api/students/{id}` | Get one student | – |
| POST | `/api/students` | Add student | – |
| PUT | `/api/students/{id}` | Update student | `X-Admin-Key` |
| DELETE | `/api/students/{id}` | Delete student | `X-Admin-Key` |
| POST | `/api/admin/verify` | Check admin key | `X-Admin-Key` |

Request body (POST/PUT):
```json
{ "name": "Aarav Sharma", "email": "aarav@example.com", "department": "Computer Science", "year": 2 }
```
Status codes: `200` OK, `201` created, `401` key missing, `403` key invalid, `404` not found, `409` duplicate email, `422` validation error, `500` database error.

## Database Configuration

Table `students`: `id` (serial PK), `name`, `email` (unique), `department`, `year` (1–6), `created_at` (timestamp, default now). Full script in `database/schema.sql`. The backend reads `DATABASE_URL` from the environment.

## Deployment

**Database (Neon/Supabase):** create project, run `schema.sql`, copy connection string (use `sslmode=require`).

**Backend (Render):** New Web Service from the GitHub repo.
- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Environment variables: `DATABASE_URL`, `ADMIN_KEY`, `FRONTEND_ORIGINS` (your Vercel URL, e.g. `https://my-app.vercel.app`)

**Frontend (Vercel):** Import the repo.
- Root directory: `frontend`, framework preset: Vite
- Environment variable: `VITE_API_URL` = your Render backend URL

Note: Render's free tier sleeps after inactivity, so the first request may take ~30–60 seconds.

## Submission Links

GitHub repo: https://github.com/gunalkm67-ops/student-management-system
Live app: https://student-management-system-nu-swart.vercel.app
Backend API: https://student-management-system-uuao.onrender.com