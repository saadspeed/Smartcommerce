from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.base import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)

    amount = Column(Float, nullable=False)
    payment_method = Column(String(50), nullable=False, default="card")

    status = Column(String(30), nullable=False, default="accepted")

    fraud_score = Column(Float, nullable=True)
    risk_level = Column(String(50), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())