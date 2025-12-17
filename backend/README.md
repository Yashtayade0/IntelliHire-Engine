# IntelliHire Backend (Express + Mongoose)

## Setup
- Node.js 18+
- Create a `.env` file in `backend/` with:
  - `MONGODB_URI=<your mongodb connection string>`
  - `JWT_SECRET=<your jwt secret>`
  - `NLP_BASE_URL=http://127.0.0.1:8001` (FastAPI microservice)
  - `RAPIDAPI_KEY=<your RapidAPI key>` (for JSearch)
  - Optional: Cloudinary/Supabase keys if using resume uploads.

Example:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/intellihire?retryWrites=true&w=majority
JWT_SECRET=super-secret-value
```

## Run
```bash
npm install
npm start
```
Server starts only after a successful MongoDB connection.

## Notes
- If `MONGODB_URI` is missing or invalid, startup fails fast with a clear error. 
- Queries will not buffer silently; connection issues are logged via Mongoose events.
 - Jobs API: `/api/jobs/search?q=backend%20engineer` and matching via `/api/jobs/match`.
 - NLP Service: run from `backend/nlp` with `uvicorn main:app --reload --port 8001`.
