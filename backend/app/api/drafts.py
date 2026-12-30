from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.security import require_marketing_user
from app.database import get_db
from app.generators.template_generator import TemplateGenerator
from app.models.asset import Asset
from app.models.brief import Brief
from app.services.validation_service import validate_asset_content

router = APIRouter(dependencies=[Depends(require_marketing_user)])
generator = TemplateGenerator()


class AssetUpdate(BaseModel):
    content: str


def serialize_asset(asset: Asset) -> dict:
    return {
        "id": asset.id,
        "brief_id": asset.brief_id,
        "asset_type": asset.asset_type,
        "title": asset.title,
        "content": asset.content,
        "approval_status": asset.approval_status,
        "validation_errors": validate_asset_content(asset.asset_type, asset.content),
    }


@router.get("/")
def list_drafts(brief_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Asset)
    if brief_id is not None:
        query = query.filter(Asset.brief_id == brief_id)
    assets = query.order_by(Asset.id.asc()).all()
    return {"drafts": [serialize_asset(a) for a in assets]}


@router.post("/generate/{brief_id}")
def generate_drafts(
    brief_id: int,
    regenerate: bool = False,
    db: Session = Depends(get_db),
):
    brief = db.query(Brief).filter(Brief.id == brief_id).first()
    if not brief:
        raise HTTPException(status_code=404, detail="Event brief not found.")

    existing = db.query(Asset).filter(Asset.brief_id == brief_id).order_by(Asset.id.asc()).all()
    if existing and not regenerate:
        return {"drafts": [serialize_asset(a) for a in existing]}

    if existing and regenerate:
        for item in existing:
            db.delete(item)
        db.commit()

    generated = generator.generate(
        {
            "event_title": brief.event_title,
            "program": brief.program,
            "event_type": brief.event_type,
            "event_datetime": brief.event_datetime,
            "target_audience": brief.target_audience,
            "registration_goal": brief.registration_goal,
        }
    )

    saved: list[Asset] = []
    for item in generated:
        asset = Asset(
            brief_id=brief.id,
            asset_type=item["asset_type"],
            title=item["title"],
            content=item["content"],
            approval_status="pending",
        )
        db.add(asset)
        saved.append(asset)

    db.commit()
    for a in saved:
        db.refresh(a)

    return {"drafts": [serialize_asset(a) for a in saved]}


@router.put("/{asset_id}")
def update_draft(asset_id: int, payload: AssetUpdate, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Draft not found.")
    asset.content = payload.content
    asset.approval_status = "pending"
    db.commit()
    db.refresh(asset)
    return {"message": "Draft saved.", "draft": serialize_asset(asset)}
