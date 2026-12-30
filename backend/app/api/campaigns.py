from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.api.audit import log_activity
from app.core.security import require_marketing_user
from app.database import get_db
from app.models.brief import Brief
from app.models.campaign import Campaign
from app.models.user import User
from app.services.campaign_service import get_or_generate_recommendations, list_campaigns

router = APIRouter(dependencies=[Depends(require_marketing_user)])


class CampaignOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    brief_id: int
    name: str
    channel: str
    icon: str
    target_audience: str
    reason: str
    budget: int
    cpr: int
    estimated_registrations: int
    selected: bool
    status: str


class PlanItemUpdate(BaseModel):
    id: int
    budget: int
    selected: bool


class ApprovePlanRequest(BaseModel):
    brief_id: int
    items: list[PlanItemUpdate]


@router.get("/")
def get_campaigns(brief_id: int | None = None, db: Session = Depends(get_db)):
    campaigns = list_campaigns(db, brief_id)
    return {"campaigns": [CampaignOut.model_validate(c) for c in campaigns]}


@router.post("/recommendations/{brief_id}")
def generate_recommendations(brief_id: int, db: Session = Depends(get_db)):
    brief = db.query(Brief).filter(Brief.id == brief_id).first()
    if not brief:
        raise HTTPException(status_code=404, detail="Event brief not found.")

    campaigns = get_or_generate_recommendations(db, brief)
    return {
        "brief_id": brief.id,
        "registration_goal": brief.registration_goal,
        "recommendations": [CampaignOut.model_validate(c) for c in campaigns],
    }


@router.post("/approve")
def approve_campaign_plan(
    payload: ApprovePlanRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_marketing_user),
):
    updated: list[Campaign] = []
    for item in payload.items:
        campaign = (
            db.query(Campaign)
            .filter(Campaign.id == item.id, Campaign.brief_id == payload.brief_id)
            .first()
        )
        if not campaign:
            continue
        campaign.budget = max(0, item.budget)
        campaign.selected = item.selected
        campaign.estimated_registrations = (
            round(campaign.budget / campaign.cpr) if campaign.cpr > 0 else 0
        )
        campaign.status = "approved" if item.selected else "deselected"
        updated.append(campaign)

    db.commit()
    for c in updated:
        db.refresh(c)

    selected_channels = [c.channel for c in updated if c.selected]
    log_activity(
        db,
        actor_id=current_user.id,
        action="Campaign Plan Approved",
        entity_type="campaign",
        entity_id=payload.brief_id,
        details=f"Approved {len(selected_channels)} channels: {', '.join(selected_channels)}",
    )

    return {
        "message": "Campaign plan approved and saved.",
        "campaigns": [CampaignOut.model_validate(c) for c in updated],
    }
