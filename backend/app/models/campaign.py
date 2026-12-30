from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text

from app.database import Base


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    brief_id = Column(Integer, ForeignKey("briefs.id"), nullable=False)
    name = Column(String(255), nullable=False)
    channel = Column(String(100), nullable=False)
    icon = Column(String(20), default="📣", nullable=False)
    target_audience = Column(String(255), default="", nullable=False)
    reason = Column(Text, default="", nullable=False)
    budget = Column(Integer, default=0, nullable=False)
    cpr = Column(Integer, default=20, nullable=False)
    estimated_registrations = Column(Integer, default=0, nullable=False)
    selected = Column(Boolean, default=True, nullable=False)
    status = Column(String(50), default="recommended", nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
