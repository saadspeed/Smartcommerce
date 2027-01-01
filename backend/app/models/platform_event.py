from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func

from app.database.base import Base


class PlatformEvent(Base):
    __tablename__ = "platform_events"

    id = Column(Integer, primary_key=True, index=True)

    event_type = Column(String(100), nullable=False, index=True)
    event_topic = Column(String(100), nullable=True, index=True)

    user_id = Column(Integer, nullable=True, index=True)
    customer_id = Column(String(100), nullable=True, index=True)

    product_id = Column(Integer, nullable=True, index=True)
    order_id = Column(Integer, nullable=True, index=True)
    payment_id = Column(Integer, nullable=True, index=True)

    event_data = Column(JSON, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True
    )