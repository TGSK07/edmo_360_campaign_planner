from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.audit import log_activity
from app.core.security import require_marketing_user
from app.database import get_db
from app.models.asset import Asset
from app.models.brief import Brief
from app.models.campaign import Campaign
from app.models.user import User
from app.services.launch_service import can_launch_campaign
from app.services.validation_service import validate_asset_content

router = APIRouter(dependencies=[Depends(require_marketing_user)])


def _launch_readiness(db: Session, brief_id: int) -> dict:
    assets = db.query(Asset).filter(Asset.brief_id == brief_id).order_by(Asset.id.asc()).all()
    approved_assets = [a for a in assets if a.approval_status == "approved"]
    unapproved = [a.title for a in assets if a.approval_status != "approved"]
    invalid = [a.title for a in assets if validate_asset_content(a.asset_type, a.content)]
    all_approved = len(assets) > 0 and len(unapproved) == 0 and len(invalid) == 0

    selected_campaigns = (
        db.query(Campaign)
        .filter(Campaign.brief_id == brief_id, Campaign.selected == True)  # noqa: E712
        .order_by(Campaign.id.asc())
        .all()
    )
    already_launched = any(c.status == "launched" for c in selected_campaigns)
    total_budget = sum(c.budget for c in selected_campaigns)
    estimated_registrations = sum(c.estimated_registrations for c in selected_campaigns)

    return {
        "brief_id": brief_id,
        "total_assets": len(assets),
        "approved_assets": len(approved_assets),
        "unapproved_assets": unapproved,
        "invalid_assets": invalid,
        "approved_asset_list": [
            {"id": a.id, "title": a.title, "asset_type": a.asset_type, "approval_status": a.approval_status}
            for a in approved_assets
        ],
        "selected_campaigns": [
            {
                "id": c.id,
                "name": c.name,
                "channel": c.channel,
                "icon": c.icon,
                "budget": c.budget,
                "estimated_registrations": c.estimated_registrations,
                "status": c.status,
            }
            for c in selected_campaigns
        ],
        "total_budget": total_budget,
        "estimated_registrations": estimated_registrations,
        "can_launch": can_launch_campaign("ready", all_approved) and len(selected_campaigns) > 0,
        "launched": already_launched,
    }


@router.get("/live")
def list_live_campaigns(db: Session = Depends(get_db)):
    rows = (
        db.query(Campaign, Brief)
        .join(Brief, Campaign.brief_id == Brief.id)
        .filter(Campaign.status == "launched")
        .order_by(Campaign.id.desc())
        .all()
    )
    return {
        "live_campaigns": [
            {
                "id": c.id,
                "event_title": b.event_title,
                "program": b.program,
                "channel": c.channel,
                "icon": c.icon,
                "budget": c.budget,
                "estimated_registrations": c.estimated_registrations,
                "status": "Launched",
            }
            for c, b in rows
        ]
    }


@router.get("/status/{brief_id}")
def get_launch_status(brief_id: int, db: Session = Depends(get_db)):
    brief = db.query(Brief).filter(Brief.id == brief_id).first()
    if not brief:
        raise HTTPException(status_code=404, detail="Event brief not found.")
    return _launch_readiness(db, brief_id)


@router.post("/{brief_id}")
def launch_campaign(
    brief_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_marketing_user),
):
    brief = db.query(Brief).filter(Brief.id == brief_id).first()
    if not brief:
        raise HTTPException(status_code=404, detail="Event brief not found.")

    readiness = _launch_readiness(db, brief_id)
    if not readiness["can_launch"]:
        if readiness["total_assets"] == 0:
            raise HTTPException(status_code=400, detail="Cannot launch: no assets generated yet.")
        if len(readiness["selected_campaigns"]) == 0:
            raise HTTPException(status_code=400, detail="Cannot launch: no campaigns selected.")
        raise HTTPException(
            status_code=400,
            detail=(
                "Cannot launch: all assets must be approved and valid first. "
                f"Unapproved: {', '.join(readiness['unapproved_assets'])}"
            ),
        )

    campaigns = (
        db.query(Campaign)
        .filter(Campaign.brief_id == brief_id, Campaign.selected == True)  # noqa: E712
        .all()
    )
    for c in campaigns:
        c.status = "launched"
    db.commit()

    channels = [c.channel for c in campaigns]
    log_activity(
        db,
        actor_id=current_user.id,
        action="Campaign Launched",
        entity_type="launch",
        entity_id=brief_id,
        details=f"Launched '{brief.event_title}' on {', '.join(channels)}",
    )

    return {
        "message": f"Campaigns for '{brief.event_title}' launched successfully!",
        "brief_id": brief_id,
        "status": "Launched",
        "launched_channels": channels,
    }
