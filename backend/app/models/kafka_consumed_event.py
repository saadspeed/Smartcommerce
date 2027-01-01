from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.sql import func

from app.database.base import Base


class KafkaConsumedEvent(Base):
    __tablename__ = "kafka_consumed_events"

    id = Column(Integer, primary_key=True, index=True)

    kafka_topic = Column(String(100), nullable=False, index=True)
    kafka_partition = Column(Integer, nullable=False)
    kafka_offset = Column(Integer, nullable=False, index=True)
    kafka_key = Column(String(255), nullable=True, index=True)

    event_id = Column(Integer, nullable=True, index=True)
    event_type = Column(String(100), nullable=True, index=True)
    event_topic = Column(String(100), nullable=True, index=True)

    user_id = Column(Integer, nullable=True, index=True)
    customer_id = Column(String(100), nullable=True, index=True)
    product_id = Column(Integer, nullable=True, index=True)
    order_id = Column(Integer, nullable=True, index=True)
    payment_id = Column(Integer, nullable=True, index=True)

    event_data = Column(JSON, nullable=True)
    raw_payload = Column(JSON, nullable=True)

    kafka_created_at = Column(String(100), nullable=True)
    consumed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)