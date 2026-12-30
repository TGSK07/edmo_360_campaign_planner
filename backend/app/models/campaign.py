from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String

from app.database import Base


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    brief_id = Column(Integer, ForeignKey("briefs.id"), nullable=False)
    name = Column(String(255), nullable=False)
    channel = Column(String(100), nullable=False)
    status = Column(String(50), default="draft", nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
