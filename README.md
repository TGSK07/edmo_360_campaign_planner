# EDMO 360 Campaign Planner

## Project Overview
A simple marketing campaign planner for university recruitment events. (EDMO Assignment)

From the Dashboard, click **+ New Event** to open the **EDMO AI** chat popup and complete the full flow:
1. Create an event brief.
2. Review and approve channel recommendations (budgets, CPR, registration goals).
3. Generate template-based ad copy, landing page, and registration form (no external LLM).
4. Validate content rules and approve each asset.
5. Launch the campaign and view history in **Activity Logs**.

**Roles:**
- **Marketing User** (`marketing@edmo.edu` / `password123`) — full access.
- **Admissions Advisor** (`advisor@edmo.edu` / `password123`) — blocked from the planner.

---

## Demo Video

<video src="https://drive.google.com/uc?export=download&id=1n6cfrgHcv1t8CXHnIISp5BCUcN2vue7U" autoplay loop muted playsinline controls width="100%"></video>

[Watch Demo Video on Google Drive](https://drive.google.com/file/d/1n6cfrgHcv1t8CXHnIISp5BCUcN2vue7U/view?usp=sharing)

---

## Setup Instructions

```bash
# 1. Backend setup
cd backend && python -m venv .venv && .venv\Scripts\activate && pip install -r requirements.txt
uvicorn app.main:app --reload

# 2. Frontend setup
cd ../frontend && npm install
npm run dev
```

*Uses SQLite by default. To use PostgreSQL, copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`.*

---

## Architecture Diagram

```mermaid
flowchart LR
    UI["React Frontend - Dashboard, AI Chat, Activity Logs"]
    API["FastAPI Backend - JWT Auth and Role Checks"]
    SVC["Services and Template Generator - Validation, Approvals, Launch"]
    DB[("SQLite or PostgreSQL")]

    UI --> API --> SVC --> DB
```

---

## Database Model

```mermaid
erDiagram
    USERS ||--o{ BRIEFS : creates
    USERS ||--o{ AUDIT_LOGS : logs
    BRIEFS ||--o{ CAMPAIGNS : has
    BRIEFS ||--o{ ASSETS : has

    USERS {
        int id PK
        string email
        string full_name
        string role
    }
    BRIEFS {
        int id PK
        string event_type
        string program
        string event_title
        string event_datetime
        string target_audience
        int registration_goal
        int paid_budget
    }
    CAMPAIGNS {
        int id PK
        int brief_id FK
        string channel
        int budget
        int cpr
        int estimated_registrations
        bool selected
        string status
    }
    ASSETS {
        int id PK
        int brief_id FK
        string asset_type
        string title
        text content
        string approval_status
    }
    AUDIT_LOGS {
        int id PK
        int actor_id FK
        string action
        string entity_type
        text details
        datetime created_at
    }
```

---

## Key Technical Decisions
- **Role Security on Both Sides**: FastAPI blocks non-marketing users with `401`/`403`, and React hides/blocks planner pages.
- **Template Generator Only**: Uses a clean `ContentGenerator` interface with local templates—fast, predictable, and no external LLM needed.
- **Selected-Channel Drafts**: Only generates drafts for the channels you pick (plus the landing page and registration form).
- **Strict Backend Validation**: Checks Google char limits (30/90), blocks admission/outcome guarantees, requires email consent, resets approval on edit, and blocks launch if any asset is unapproved.
- **SQLAlchemy Persistence**: Works out of the box with SQLite and switches to PostgreSQL via `.env`.

---

## AI Coding Tools Used
- **Google Antigravity (Gemini)**: Used for scaffolding, building FastAPI/React features, UI styling, and writing pytest tests.
