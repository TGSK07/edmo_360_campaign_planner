# EDMO 360 Campaign Planner

A full-stack 360° campaign planning platform for managing marketing briefs, AI/template-assisted campaign recommendations, asset drafts, approval workflows, launch readiness, and audit logs.

## Project Structure

- `frontend/` — React (Vite) single-page application
- `backend/` — FastAPI backend with SQLAlchemy models, services, content generators, and pytest suite

## Getting Started

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Running Tests

```bash
cd backend
pytest
```
