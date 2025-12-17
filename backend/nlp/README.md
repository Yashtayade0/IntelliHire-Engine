# IntelliHire NLP Microservice (FastAPI)

Implements resume → text conversion, cleaning, skill extraction, and job matching via embeddings.

## Endpoints
- POST `/process`: multipart file (`file`), returns `{ text, cleaned_text, skills, summary }`
- POST `/match`: JSON `{ resume_text?, skills?, jobs: [{title, description, skills?}] }`, returns top matches with cosine scores and matched skills.

## Setup
```bash
# From backend/nlp
python -m venv .venv
. .venv/Scripts/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

## Notes
- PDF: pdfminer.six; DOCX: python-docx
- Embeddings: sentence-transformers `all-MiniLM-L6-v2`
- Skills dictionary: `skills.json` (extend as needed)
