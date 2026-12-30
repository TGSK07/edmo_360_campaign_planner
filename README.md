# EDMO 360 Campaign Planner

## Project Overview

**EDMO 360 Campaign Planner** is a full-stack higher-education marketing campaign planning prototype inspired by [goedmo.com](https://goedmo.com/). It guides marketing teams from event brief creation to simulated multi-channel campaign launch inside an interactive **EDMO AI Campaign Assistant** chat workflow:

- **Role-Based Access Control (JWT)**: `Marketing User` gets full planner access; `Admissions Advisor` is blocked on both frontend and backend.
- **Event Briefs & Dashboard**: Create and track recruitment events (Webinars, Open Houses, Info Sessions, etc.) with registration goals and paid budgets.
- **Channel Recommendations**: Automatically generates 6 channel recommendations (*Meta Ads, LinkedIn, Google Search, Retargeting, Email, Organic Social*) with editable budgets, CPR, estimated registrations, and goal progress.
- **Template-Based Content Generation**: Generates ad copy for selected channels, a landing page, and a registration form using a deterministic template generator (no external LLM required).
- **Compliance Validation & Approval Workflow**: Enforces Google Ads character limits (30-char headline / 90-char description), blocks admission guarantees and guaranteed career outcomes, requires an email consent checkbox, resets approval on edit, and blocks launch until all assets are approved.
- **Simulated Launch & Activity Logs**: Launches approved campaigns with a confirmation step and records all approvals, edits, and launches with user and timestamp.

---

## Setup Instructions (5 Commands)

```bash
# 1. Install backend dependencies
cd backend && python -m venv .venv && .venv\Scripts\activate && pip install -r requirements.txt

# 2. Start the FastAPI backend (http://localhost:8000)
uvicorn app.main:app --reload

# 3. Run the backend test suite (11 tests)
set PYTHONPATH=. && pytest -v

# 4. Install frontend dependencies
cd ../frontend && npm install

# 5. Start the React frontend (http://localhost:3000)
npm run dev
```

> **Demo Accounts (seeded automatically):**
> - Marketing User (full access): `marketing@edmo.edu` / `password123`
> - Admissions Advisor (blocked): `advisor@edmo.edu` / `password123`
>
> **Database:** Uses SQLite (`backend/edmo_campaign_planner.db`) out of the box. To use PostgreSQL, copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`.

---

## Architecture Diagram

```mermaid
flowchart LR
    UI["React + Vite Frontend<br/>(Dashboard, EDMO AI Chat Drawer, Activity Logs)"]
    API["FastAPI Backend<br/>(JWT Auth & Role Guards)"]
    SVC["Services Layer<br/>(Campaign, Validation, Approval, Launch)"]
    GEN["TemplateGenerator<br/>(ContentGenerator Interface)"]
    DB[("SQLAlchemy DB<br/>(SQLite / PostgreSQL)")]

    UI -- "REST / JSON + Bearer JWT" --> API
    API --> SVC
    API --> GEN
    SVC --> DB
    API --> DB
```

---

## Database Model

```mermaid
erDiagram
    USERS ||--o{ BRIEFS : creates
    USERS ||--o{ AUDIT_LOGS : triggers
    BRIEFS ||--o{ CAMPAIGNS : has
    BRIEFS ||--o{ ASSETS : has

    USERS {
        int id PK
        string email UK
        string full_name
        string hashed_password
        string role
        datetime created_at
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
        int created_by FK
        datetime created_at
    }

    CAMPAIGNS {
        int id PK
        int brief_id FK
        string name
        string channel
        string icon
        string target_audience
        text reason
        int budget
        int cpr
        int estimated_registrations
        bool selected
        string status
        datetime created_at
    }

    ASSETS {
        int id PK
        int brief_id FK
        int campaign_id FK
        string asset_type
        string title
        text content
        string approval_status
        datetime created_at
    }

    AUDIT_LOGS {
        int id PK
        int actor_id FK
        string action
        string entity_type
        int entity_id
        text details
        datetime created_at
    }
```

---

## Key Technical Decisions

1. **Dual Frontend + Backend Role Enforcement**: Router-level FastAPI dependency (`require_marketing_user`) enforces `401`/`403` at the API boundary, while React `ProtectedRoute` prevents Admissions Advisors from viewing planner screens.
2. **Pluggable `ContentGenerator` Interface (No External LLM)**: Implemented a deterministic `TemplateGenerator` behind `ContentGenerator` so content generation is fast, reliable, offline-capable, and easy to swap later.
3. **Channel-Scoped Draft Generation**: Only generates ad copy for channels selected in the campaign plan (plus the shared landing page and registration form), preventing unnecessary approval overhead.
4. **Backend-First Validation & Launch Gate**: All compliance rules (Google char limits, banned guarantee/outcome phrases, email consent checkbox) and launch restrictions are enforced on the server so invalid or unapproved assets can never be launched.
5. **SQLAlchemy Portable Persistence**: Uses SQLAlchemy ORM so the prototype runs zero-config on SQLite while supporting PostgreSQL via `DATABASE_URL`.
6. **Conversational Bottom Chat Drawer**: Consolidates the 5-step campaign lifecycle into a single EDMO-themed chat popup launched from the Dashboard while keeping Activity Logs in a dedicated audit view.

---

## AI Coding Tools Used

- **Google Antigravity (Gemini)**: Used to scaffold the project structure, implement FastAPI endpoints and React components, iterate on the EDMO-inspired UI/chat drawer, and author the `pytest` backend test suite.
