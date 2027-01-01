from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db

from app.models.user_model import User
from app.models.product_model import Product
from app.models.cart_model import Cart
from app.models.cart_item_model import CartItem
from app.models.order_model import Order
from app.models.order_item_model import OrderItem

from app.schemas.order_schema import OrderResponse, OrderSummaryResponse
from app.auth.dependencies import require_client
from app.services.event_logger import log_event


router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)


@router.post("/", response_model=OrderResponse)
def create_order_from_cart(
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    cart = db.query(Cart).filter(
        Cart.user_id == current_user.id,
        Cart.status == "active"
    ).first()

    if not cart:
        raise HTTPException(
            status_code=404,
            detail="Active cart not found"
        )

    cart_items = db.query(CartItem).filter(
        CartItem.cart_id == cart.id
    ).all()

    if not cart_items:
        raise HTTPException(
            status_code=400,
            detail="Cart is empty"
        )

    total_amount = 0.0
    total_items = 0
    order_items_data = []

    for item in cart_items:
        line_total = item.quantity * item.unit_price
        total_amount += line_total
        total_items += item.quantity

        product = db.query(Product).filter(
            Product.id == item.product_id
        ).first()

        order_items_data.append({
            "product_id": item.product_id,
            "stock_code": product.stock_code if product else None,
            "product_name": product.description if product else None,
            "category": product.category if product else None,
            "quantity": item.quantity,
            "unit_price": item.unit_price,
            "total_price": line_total
        })

    new_order = Order(
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        total_amount=total_amount,
        status="pending"
    )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    for item in cart_items:
        order_item = OrderItem(
            order_id=new_order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
            total_price=item.quantity * item.unit_price
        )
        db.add(order_item)

    cart.status = "converted"

    db.commit()
    db.refresh(new_order)

    log_event(
        db=db,
        event_type="order_created",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        order_id=new_order.id,
        event_data={
            "order_id": new_order.id,
            "cart_id": cart.id,
            "customer_id": current_user.customer_id,
            "total_amount": total_amount,
            "total_items": total_items,
            "status": new_order.status,
            "items": order_items_data
        }
    )

    db.refresh(new_order)

    return new_order


@router.get("/", response_model=list[OrderSummaryResponse])
def get_my_orders(
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    orders = db.query(Order).filter(
        Order.user_id == current_user.id
    ).order_by(Order.created_at.desc()).all()

    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order_detail(
    order_id: int,
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order