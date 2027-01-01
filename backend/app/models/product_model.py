from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.sql import func

from app.database.base import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    stock_code = Column(String(50), unique=True, index=True, nullable=False)
    description = Column(String(500), nullable=False)

    unit_price = Column(Float, nullable=True)
    country = Column(String(100), nullable=True)
    category = Column(String(100), nullable=True)
    image_url = Column(String(500), nullable=True)

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())