from pydantic import BaseModel
from typing import List, Optional, Union
from datetime import datetime


class CartItemCreate(BaseModel):
    product_id: Union[int, str]
    quantity: int = 1


class CartItemUpdate(BaseModel):
    quantity: int


class CartItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    created_at: datetime

    class Config:
        from_attributes = True


class CartResponse(BaseModel):
    id: int
    user_id: int
    status: str
    created_at: datetime
    updated_at: datetime
    items: List[CartItemResponse] = []

    class Config:
        from_attributes = True


class CartSummaryResponse(BaseModel):
    cart_id: int
    total_items: int
    total_amount: float
    items: List[CartItemResponse]