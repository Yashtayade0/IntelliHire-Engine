# IntelliHire Engine

A full‑stack job discovery and matching app. The backend integrates with RapidAPI JSearch for job listings and an NLP microservice for skill extraction and embedding‑based matching. The frontend is a Vite + React app that shows matched jobs, search results, favorites, and resume insights.

## Features
- Job search via RapidAPI JSearch
- Smart matching using resume text/skills (NLP service)
- Optional location filtering throughout the stack
- Valid external apply links on job cards
- Loading states, empty states, and small API debug overlay
- Favorites and protected Dashboard

## Project Structure
```
backend/
  server.js
  controllers/ jobs.controller.js
  routes/      jobs.routes.js
  models/      *.js
  middlewares/ *.js
  nlp/         (FastAPI service)
frontend/
  src/
    components/
    pages/
    services/
```

## Prerequisites
- Node.js 18+ and npm
- Python 3.10+ (for the NLP microservice)
- RapidAPI key for JSearch
- MongoDB connection (for auth/resumes)

## Quick Start

### 1) Backend API
Create a `.env` file in `backend/`:
```
RAPIDAPI_KEY=<your_rapidapi_key>
MONGODB_URI=<your_mongodb_uri>
JWT_SECRET=<your_jwt_secret>
NLP_BASE_URL=http://127.0.0.1:8001
PORT=5000
```
Install and run:
```bash
cd backend
npm install
npm run start
```
The server prints its port on startup.

### 2) NLP Microservice (FastAPI)
```bash
cd backend/nlp
# (recommended) create and activate a venv
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell
pip install -r requirements.txt

# run FastAPI (default http://127.0.0.1:8001)
uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

### 3) Frontend (Vite + React)
```bash
cd frontend
npm install
npm run dev
```
Vite prints the local dev URL.

## Configuration
- `backend/.env`
  - `RAPIDAPI_KEY`: RapidAPI JSearch key (required)
  - `NLP_BASE_URL`: FastAPI base URL (default `http://127.0.0.1:8001`)
  - `MONGODB_URI`: Mongo connection string
  - `JWT_SECRET`: Secret for auth tokens
  - `PORT`: Backend port (optional)
- Frontend
  - Default dev settings work without additional env. If you add envs, use Vite’s `VITE_` prefix.

## API Overview
Base path typically: `/api` (see `backend/server.js`). Key routes:

- `GET /jobs/search?q=...&page=1&num_pages=1&location=Remote`
  - Returns raw jobs from JSearch with skill enrichment.
- `POST /jobs/match` (auth)
  - Body: `{ resumeText?: string, skills?: string[], jobs?: Job[], top_k?: number, location?: string }`
  - If `jobs` omitted, backend fetches jobs internally; responds with ranked matches.
- `POST /jobs/match-public` (no auth)
  - Same as above; use when not signed in.

Response shape (match):
```
{
  success: true,
  results: [
    {
      job: { id, title, description, skills, company, apply_link, location, ... },
      match_score: 87.5,
      matched_skills: ["react", "node", ...]
    }
  ]
}
```

## Development Notes
- Dashboard shows matched results only. Search page shows raw search results.
- Location filters are applied in both backend queries and post‑filtering.
- NLP matching uses embeddings and skill overlap. The backend avoids calling NLP with an empty job set.
- Apply links are validated client‑side and preserved end‑to‑end from JSearch.
- A small API debug badge can be toggled to see last API calls (see frontend services/components).

## Troubleshooting
- 400/404 on match (protected): Fallback to `/jobs/match-public` or ensure a resume is uploaded.
- 502 from NLP: Verify the FastAPI service is running and `NLP_BASE_URL` is correct.
- Missing apply links: Ensure fields flow from backend; links must be valid http(s) to render.
- No jobs for a location: Try broader queries or remove the location filter.

## Useful Scripts
Backend:
```bash
cd backend
npm run start
```
Frontend:
```bash
cd frontend
npm run dev
```
NLP:
```bash
cd backend/nlp
uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

---
If you want, I can add a minimal Postman collection or cURL examples for each endpoint.
