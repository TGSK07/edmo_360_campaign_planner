from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.audit import log_activity
from app.api.drafts import serialize_asset
from app.core.security import require_marketing_user
from app.database import get_db
from app.models.asset import Asset
from app.models.user import User
from app.services.approval_service import decide_approval
from app.services.validation_service import validate_asset_content

router = APIRouter(dependencies=[Depends(require_marketing_user)])


class ApprovalDecisionRequest(BaseModel):
    decision: str


@router.get("/")
def list_approvals(brief_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Asset)
    if brief_id is not None:
        query = query.filter(Asset.brief_id == brief_id)
    assets = query.order_by(Asset.id.asc()).all()
    return {"approvals": [serialize_asset(a) for a in assets]}


@router.post("/{asset_id}/decision")
def submit_decision(
    asset_id: int,
    payload: ApprovalDecisionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_marketing_user),
):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")

    try:
        new_status = decide_approval(asset.approval_status, payload.decision)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if new_status == "approved":
        errors = validate_asset_content(asset.asset_type, asset.content)
        if errors:
            raise HTTPException(
                status_code=400,
                detail="Validation failed: " + " | ".join(errors),
            )

    asset.approval_status = new_status
    db.commit()
    db.refresh(asset)

    log_activity(
        db,
        actor_id=current_user.id,
        action=f"Asset {new_status.capitalize()}",
        entity_type="asset",
        entity_id=asset.id,
        details=f"{asset.title} marked as {new_status}",
    )

    return {"message": f"Asset {new_status}.", "asset": serialize_asset(asset)}
