from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.core.security import require_marketing_user
from app.database import get_db
from app.models.brief import Brief
from app.models.user import User
from app.services.validation_service import validate_brief

router = APIRouter(dependencies=[Depends(require_marketing_user)])


class BriefCreate(BaseModel):
    event_type: str
    program: str
    event_title: str
    event_datetime: str
    target_audience: str
    registration_goal: int = 0
    paid_budget: int = 0


class BriefOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_type: str
    program: str
    event_title: str
    event_datetime: str
    target_audience: str
    registration_goal: int
    paid_budget: int


@router.get("/")
def list_briefs(db: Session = Depends(get_db)):
    briefs = db.query(Brief).order_by(Brief.id.desc()).all()
    return {"briefs": [BriefOut.model_validate(b) for b in briefs]}


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_brief(
    payload: BriefCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_marketing_user),
):
    errors = validate_brief(
        payload.event_title,
        payload.registration_goal,
        payload.paid_budget,
    )
    if errors:
        raise HTTPException(status_code=400, detail=" ".join(errors))

    brief = Brief(
        event_type=payload.event_type,
        program=payload.program,
        event_title=payload.event_title,
        event_datetime=payload.event_datetime,
        target_audience=payload.target_audience,
        registration_goal=payload.registration_goal,
        paid_budget=payload.paid_budget,
        created_by=current_user.id,
    )
    db.add(brief)
    db.commit()
    db.refresh(brief)
    return {"message": "Event brief saved.", "brief": BriefOut.model_validate(brief)}
