from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String

from app.database import Base


class Brief(Base):
    __tablename__ = "briefs"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(100), nullable=False)
    program = Column(String(150), nullable=False)
    event_title = Column(String(255), nullable=False)
    event_datetime = Column(String(100), nullable=False)
    target_audience = Column(String(255), nullable=False)
    registration_goal = Column(Integer, default=0, nullable=False)
    paid_budget = Column(Integer, default=0, nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
