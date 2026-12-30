from fastapi import APIRouter, Depends

from app.core.security import require_marketing_user

router = APIRouter(dependencies=[Depends(require_marketing_user)])


@router.get("/")
def list_briefs():
    return {"briefs": []}


@router.post("/")
def create_brief():
    return {"message": "Brief created placeholder"}
