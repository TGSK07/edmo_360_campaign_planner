from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import approvals, audit, auth, briefs, campaigns, drafts, launch
from app.core.config import settings
from app.database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.APP_NAME)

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
