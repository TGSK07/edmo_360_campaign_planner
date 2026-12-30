from fastapi import APIRouter, Depends

from app.core.security import require_marketing_user

router = APIRouter(dependencies=[Depends(require_marketing_user)])


@router.get("/")
def list_audit_logs():
    return {"logs": []}
