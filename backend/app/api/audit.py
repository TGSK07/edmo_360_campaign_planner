from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import require_marketing_user
from app.database import get_db
from app.models.audit_log import AuditLog
from app.models.user import User

router = APIRouter(dependencies=[Depends(require_marketing_user)])


def log_activity(
    db: Session,
    actor_id: int | None,
    action: str,
    entity_type: str,
    entity_id: int | None = None,
    details: str = "",
) -> None:
    db.add(
        AuditLog(
            actor_id=actor_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            details=details,
        )
    )
    db.commit()


@router.get("/")
def list_audit_logs(db: Session = Depends(get_db)):
    rows = (
        db.query(AuditLog, User)
        .outerjoin(User, AuditLog.actor_id == User.id)
        .order_by(AuditLog.id.desc())
        .all()
    )
    return {
        "logs": [
            {
                "id": log.id,
                "user": user.full_name if user else "System",
                "email": user.email if user else "",
                "action": log.action,
                "entity_type": log.entity_type,
                "details": log.details,
                "timestamp": log.created_at.isoformat() if log.created_at else "",
            }
            for log, user in rows
        ]
    }
