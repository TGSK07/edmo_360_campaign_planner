from fastapi import APIRouter, Depends

from app.core.security import require_marketing_user

router = APIRouter(dependencies=[Depends(require_marketing_user)])


@router.get("/")
def list_approvals():
    return {"approvals": []}


@router.post("/{asset_id}/decision")
def submit_decision(asset_id: int):
    return {"asset_id": asset_id, "status": "approved"}
