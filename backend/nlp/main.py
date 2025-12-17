from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from io import BytesIO
from typing import List, Optional, Dict, Any

import json
import re
import numpy as np

from pdfminer.high_level import extract_text as pdf_extract_text
import docx

from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="IntelliHire NLP Service", version="1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"]
)

# Load skills dictionary
with open("skills.json", "r", encoding="utf-8") as f:
    SKILLS = [s.strip().lower() for s in json.load(f)]

# Load embedding model once
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
model = SentenceTransformer(MODEL_NAME)


def clean_text(text: str) -> str:
    text = text or ""
    text = text.lower()
    # keep alphanumerics and whitespace
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_pdf_text(file_bytes: bytes) -> str:
    try:
        bio = BytesIO(file_bytes)
        # pdfminer six can accept file-like input via high_level
        text = pdf_extract_text(bio) or ""
        return text
    except Exception:
        return ""


def extract_docx_text(file_bytes: bytes) -> str:
    try:
        bio = BytesIO(file_bytes)
        document = docx.Document(bio)
        parts = []
        for p in document.paragraphs:
            if p.text:
                parts.append(p.text)
        return "\n".join(parts)
    except Exception:
        return ""


def extract_skills(text: str) -> List[str]:
    t = clean_text(text)
    found = []
    for skill in SKILLS:
        # whole word match approximated by simple substring over cleaned text
        if skill in t:
            found.append(skill)
    # de-duplicate and title-case for presentation
    return sorted(list(set([s.strip() for s in found])), key=lambda x: x)


def summarize_text(text: str, max_sentences: int = 2) -> str:
    if not text:
        return ""
    # split on newlines or sentence end punctuation
    parts = re.split(r"\n+|(?<=[.!?])\s+", text)
    parts = [p.strip() for p in parts if p and len(p.strip()) > 0]
    return " ".join(parts[:max_sentences])


class JobItem(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    skills: Optional[List[str]] = None

class MatchRequest(BaseModel):
    resume_text: Optional[str] = None
    skills: Optional[List[str]] = None
    jobs: List[JobItem]
    top_k: int = 10


@app.post("/process")
async def process_resume(file: UploadFile = File(...)) -> Dict[str, Any]:
    """Accepts a PDF/DOCX file, returns text, cleaned_text, extracted skills, and summary."""
    data = await file.read()
    text = ""
    if file.filename.lower().endswith(".pdf"):
        text = extract_pdf_text(data)
    elif file.filename.lower().endswith(".docx"):
        text = extract_docx_text(data)
    else:
        # Try best effort for other types
        try:
            text = data.decode("utf-8", errors="ignore")
        except Exception:
            text = ""

    cleaned = clean_text(text)
    skills = extract_skills(cleaned)
    summary = summarize_text(text)
    return {
        "text": text,
        "cleaned_text": cleaned,
        "skills": [s.title() for s in skills],
        "summary": summary
    }


@app.post("/match")
async def match_jobs(req: MatchRequest) -> Dict[str, Any]:
    """Computes semantic similarity between resume and jobs; returns top matches with scores and matched skills."""
    if not req.resume_text and not req.skills:
        return {"error": "Provide resume_text or skills"}

    # Build a resume text (skills joined if only skills present)
    resume_text = req.resume_text or " ".join(req.skills or [])
    resume_vec = model.encode(resume_text, normalize_embeddings=True)

    job_texts = [f"{j.title}\n{j.description}" for j in req.jobs]
    job_vecs = model.encode(job_texts, normalize_embeddings=True)

    # cosine similarity
    sims = cosine_similarity([resume_vec], job_vecs)[0]

    # Build response with matched skills overlap signals
    results = []
    resume_skills = set([s.lower() for s in (req.skills or extract_skills(resume_text))])
    for idx, job in enumerate(req.jobs):
        score = float(sims[idx])
        job_skills = set([s.lower() for s in (job.skills or [])])
        overlap = sorted(list(resume_skills.intersection(job_skills))) if job_skills else []
        results.append({
            "job": {
                "id": job.id,
                "title": job.title,
                "description": job.description,
                "skills": job.skills or []
            },
            "match_score": round(score * 100),
            "matched_skills": [s.title() for s in overlap]
        })

    # sort by score desc and truncate
    results.sort(key=lambda r: r["match_score"], reverse=True)
    return {
        "results": results[: req.top_k]
    }


class SkillsRequest(BaseModel):
    text: str

class SkillsBatchRequest(BaseModel):
    texts: List[str]

@app.post("/skills")
async def skills_single(req: SkillsRequest) -> Dict[str, Any]:
    return {"skills": [s.title() for s in extract_skills(req.text)]}

@app.post("/skills-batch")
async def skills_batch(req: SkillsBatchRequest) -> Dict[str, Any]:
    lists = []
    for t in req.texts:
        lists.append([s.title() for s in extract_skills(t)])
    return {"skills": lists}

@app.get("/")
async def root():
    return {"status": "ok", "service": "IntelliHire NLP"}
