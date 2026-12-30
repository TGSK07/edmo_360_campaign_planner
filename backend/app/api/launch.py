from fastapi import APIRouter, Depends

from app.core.security import require_marketing_user

router = APIRouter(dependencies=[Depends(require_marketing_user)])


@router.post("/{campaign_id}")
def launch_campaign(campaign_id: int):
    return {"campaign_id": campaign_id, "status": "launched"}
