from fastapi import APIRouter, Depends

from app.core.security import require_marketing_user

router = APIRouter(dependencies=[Depends(require_marketing_user)])


@router.get("/")
def list_drafts():
    return {"drafts": []}


@router.post("/")
def create_draft():
    return {"message": "Draft created placeholder"}
