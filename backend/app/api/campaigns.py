from fastapi import APIRouter, Depends

from app.core.security import require_marketing_user

router = APIRouter(dependencies=[Depends(require_marketing_user)])


@router.get("/")
def get_campaigns():
    return {"campaigns": []}


@router.post("/recommendations")
def generate_recommendations():
    return {"recommendations": []}
