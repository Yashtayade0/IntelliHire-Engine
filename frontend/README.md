# IntelliHire Frontend (Vite + React)

IntelliHire is a job matching app with resume upload and authentication. This frontend is built with Vite + React and integrates with the backend API for signup/login, resume upload, and dashboard features.

## Features
- Auth: Signup, login, token persistence via `useAuthStore` (Zustand)
- Resume Upload: Upload PDF/DOCX to backend; backend extracts text and stores metadata
- Skills & Summary: Display extracted skills and summary returned from backend
- Job Matching: Client-side matching scores based on skill overlap
- Modern UI: Tailwind CSS, motion components, and clean layouts

## Prerequisites
- Node.js 18+
- Backend running at `http://localhost:5000` (see backend README or run from `backend/`)
- Env: Create a `.env` with `VITE_API_BASE_URL=http://localhost:5000/api`

## Getting Started
```bash
# In frontend/
npm install
npm run dev
```
Open http://localhost:5173

## Key Paths
- Auth service: `src/services/AuthService.js`
- Auth store: `src/store/auth.js`
- Resume upload form: `src/components/UploadForm.jsx`
- Dashboard page: `src/pages/Dashboard.jsx`
- Matching util: `src/utils/matcher.js`

## Workflow
1. Signup/Login to obtain a JWT (stored in localStorage)
2. Upload resume on the Upload page
3. Backend returns `extractedSummary` and `skills`; UI updates
4. Dashboard computes job matches using `skills`

## Notes
- Upload endpoint requires auth (`Authorization: Bearer <token>` is added automatically).
- If you change backend routes, update `API_URL` and paths in `AuthService`.
- For richer matching (weights, synonyms), consider a backend `/jobs/match` endpoint.

