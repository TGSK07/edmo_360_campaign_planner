from sqlalchemy.orm import Session

from app.models.campaign import Campaign


def list_campaigns(db: Session) -> list[Campaign]:
    return db.query(Campaign).all()


def create_campaign(db: Session, brief_id: int, name: str, channel: str) -> Campaign:
    campaign = Campaign(brief_id=brief_id, name=name, channel=channel, status="draft")
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign
