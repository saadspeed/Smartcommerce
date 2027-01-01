from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user_model import User
from app.models.product_model import Product
from app.models.cart_model import Cart
from app.models.cart_item_model import CartItem
from app.schemas.cart_schema import (
    CartItemCreate,
    CartItemUpdate,
    CartSummaryResponse
)
from app.auth.dependencies import require_client
from app.services.event_logger import log_event


router = APIRouter(
    prefix="/cart",
    tags=["Cart"]
)


def get_or_create_active_cart(db: Session, user_id: int) -> Cart:
    cart = db.query(Cart).filter(
        Cart.user_id == user_id,
        Cart.status == "active"
    ).first()

    if cart:
        return cart

    cart = Cart(
        user_id=user_id,
        status="active"
    )

    db.add(cart)
    db.commit()
    db.refresh(cart)

    return cart


def build_cart_summary(cart: Cart):
    total_items = 0
    total_amount = 0.0

    for item in cart.items:
        total_items += item.quantity
        total_amount += item.quantity * item.unit_price

    return {
        "cart_id": cart.id,
        "total_items": total_items,
        "total_amount": total_amount,
        "items": cart.items
    }


@router.get("/", response_model=CartSummaryResponse)
def get_cart(
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    cart = get_or_create_active_cart(db, current_user.id)

    db.refresh(cart)

    return build_cart_summary(cart)


@router.post("/items", response_model=CartSummaryResponse)
def add_item_to_cart(
    item_data: CartItemCreate,
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    prod_id = item_data.product_id
    product = None

    if isinstance(prod_id, int):
        product = db.query(Product).filter(
            Product.id == prod_id,
            Product.is_active == True
        ).first()

    elif isinstance(prod_id, str):
        if prod_id.startswith("semantic-"):
            parts = prod_id.split("-")
            if len(parts) >= 3:
                stock_code = "-".join(parts[2:])
                product = db.query(Product).filter(
                    Product.stock_code == stock_code,
                    Product.is_active == True
                ).first()
        else:
            try:
                numeric_id = int(prod_id)
                product = db.query(Product).filter(
                    Product.id == numeric_id,
                    Product.is_active == True
                ).first()
            except ValueError:
                product = db.query(Product).filter(
                    Product.stock_code == prod_id,
                    Product.is_active == True
                ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if item_data.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than 0"
        )

    cart = get_or_create_active_cart(db, current_user.id)

    existing_item = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == product.id
    ).first()

    action = "created"

    if existing_item:
        existing_item.quantity += item_data.quantity
        final_quantity = existing_item.quantity
        action = "quantity_increased"
    else:
        new_item = CartItem(
            cart_id=cart.id,
            product_id=product.id,
            quantity=item_data.quantity,
            unit_price=product.unit_price or 0.0
        )
        db.add(new_item)
        final_quantity = item_data.quantity

    db.commit()
    db.refresh(cart)

    log_event(
        db=db,
        event_type="add_to_cart",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        product_id=product.id,
        event_data={
            "cart_id": cart.id,
            "product_id": product.id,
            "stock_code": product.stock_code,
            "product_name": product.description,
            "category": product.category,
            "unit_price": product.unit_price or 0.0,
            "added_quantity": item_data.quantity,
            "final_quantity": final_quantity,
            "action": action
        }
    )

    db.refresh(cart)

    return build_cart_summary(cart)


@router.put("/items/{item_id}", response_model=CartSummaryResponse)
def update_cart_item(
    item_id: int,
    item_data: CartItemUpdate,
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    if item_data.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than 0"
        )

    cart = get_or_create_active_cart(db, current_user.id)

    cart_item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id
    ).first()

    if not cart_item:
        raise HTTPException(
            status_code=404,
            detail="Cart item not found"
        )

    old_quantity = cart_item.quantity

    product = db.query(Product).filter(
        Product.id == cart_item.product_id
    ).first()

    cart_item.quantity = item_data.quantity

    db.commit()
    db.refresh(cart)

    log_event(
        db=db,
        event_type="update_cart_item",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        product_id=cart_item.product_id,
        event_data={
            "cart_id": cart.id,
            "cart_item_id": cart_item.id,
            "product_id": cart_item.product_id,
            "stock_code": product.stock_code if product else None,
            "product_name": product.description if product else None,
            "category": product.category if product else None,
            "unit_price": cart_item.unit_price,
            "old_quantity": old_quantity,
            "new_quantity": item_data.quantity
        }
    )

    db.refresh(cart)

    return build_cart_summary(cart)


@router.delete("/items/{item_id}", response_model=CartSummaryResponse)
def delete_cart_item(
    item_id: int,
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    cart = get_or_create_active_cart(db, current_user.id)

    cart_item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id
    ).first()

    if not cart_item:
        raise HTTPException(
            status_code=404,
            detail="Cart item not found"
        )

    product_id = cart_item.product_id
    removed_quantity = cart_item.quantity
    unit_price = cart_item.unit_price

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    db.delete(cart_item)
    db.commit()
    db.refresh(cart)

    log_event(
        db=db,
        event_type="delete_cart_item",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        product_id=product_id,
        event_data={
            "cart_id": cart.id,
            "cart_item_id": item_id,
            "product_id": product_id,
            "stock_code": product.stock_code if product else None,
            "product_name": product.description if product else None,
            "category": product.category if product else None,
            "removed_quantity": removed_quantity,
            "unit_price": unit_price
        }
    )

    db.refresh(cart)

    return build_cart_summary(cart)


@router.delete("/", response_model=CartSummaryResponse)
def clear_cart(
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    cart = get_or_create_active_cart(db, current_user.id)

    removed_items = []

    for item in list(cart.items):
        product = db.query(Product).filter(
            Product.id == item.product_id
        ).first()

        removed_items.append({
            "cart_item_id": item.id,
            "product_id": item.product_id,
            "stock_code": product.stock_code if product else None,
            "product_name": product.description if product else None,
            "category": product.category if product else None,
            "quantity": item.quantity,
            "unit_price": item.unit_price
        })

        db.delete(item)

    db.commit()
    db.refresh(cart)

    log_event(
        db=db,
        event_type="clear_cart",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        event_data={
            "cart_id": cart.id,
            "removed_items_count": len(removed_items),
            "removed_items": removed_items
        }
    )

    db.refresh(cart)

    return build_cart_summary(cart)