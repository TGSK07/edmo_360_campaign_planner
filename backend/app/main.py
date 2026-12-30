from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import approvals, audit, auth, briefs, campaigns, drafts, launch
from app.core.config import settings
from app.core.permissions import Role
from app.core.security import hash_password
from app.database import Base, SessionLocal, engine
from app.models.user import User


def seed_default_users() -> None:
    db = SessionLocal()
    try:
        defaults = [
            ("marketing@edmo.edu", "Marketing User", "password123", Role.MARKETING_USER.value),
            ("advisor@edmo.edu", "Admissions Advisor", "password123", Role.ADMISSIONS_ADVISOR.value),
        ]
        for email, full_name, password, role in defaults:
            if not db.query(User).filter(User.email == email).first():
                db.add(
                    User(
                        email=email,
                        full_name=full_name,
                        hashed_password=hash_password(password),
                        role=role,
                    )
                )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_default_users()
    yield


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(briefs.router, prefix="/api/briefs", tags=["Briefs"])
app.include_router(campaigns.router, prefix="/api/campaigns", tags=["Campaigns"])
app.include_router(drafts.router, prefix="/api/drafts", tags=["Drafts"])
app.include_router(approvals.router, prefix="/api/approvals", tags=["Approvals"])
app.include_router(launch.router, prefix="/api/launch", tags=["Launch"])
app.include_router(audit.router, prefix="/api/audit", tags=["Audit"])


@app.get("/health")
def health_check():
    return {"status": "ok", "app": settings.APP_NAME}
