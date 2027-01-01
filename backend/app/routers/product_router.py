from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database.database import get_db
from app.models.product_model import Product
from app.schemas.product_schema import ProductCreate, ProductResponse
from app.services.event_logger import log_event


router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


def safe_float(value):
    if value is None:
        return None
    try:
        return float(value)
    except Exception:
        return None


def product_to_event_data(product: Product):
    return {
        "product_id": product.id,
        "stock_code": product.stock_code,
        "product_name": product.description,
        "category": product.category,
        "country": product.country,
        "unit_price": safe_float(product.unit_price),
        "image_url": product.image_url,
        "is_active": product.is_active
    }


@router.post("/", response_model=ProductResponse)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db)
):
    existing_product = db.query(Product).filter(
        Product.stock_code == product_data.stock_code
    ).first()

    if existing_product:
        raise HTTPException(
            status_code=400,
            detail="Product already exists"
        )

    new_product = Product(
        stock_code=product_data.stock_code,
        description=product_data.description,
        unit_price=product_data.unit_price,
        country=product_data.country,
        category=product_data.category,
        image_url=product_data.image_url,
        is_active=product_data.is_active
    )

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    log_event(
        db=db,
        event_type="product_created",
        product_id=new_product.id,
        event_data={
            "product_id": new_product.id,
            "stock_code": new_product.stock_code,
            "product_name": new_product.description,
            "category": new_product.category,
            "country": new_product.country,
            "unit_price": safe_float(new_product.unit_price),
            "image_url": new_product.image_url,
            "is_active": new_product.is_active,
            "source": "admin_or_api"
        }
    )

    db.refresh(new_product)

    return new_product


@router.get("/", response_model=list[ProductResponse])
def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    products = db.query(Product).filter(
        Product.is_active == True
    ).order_by(
        Product.id.asc()
    ).offset(skip).limit(limit).all()

    log_event(
        db=db,
        event_type="product_list_viewed",
        event_data={
            "skip": skip,
            "limit": limit,
            "returned_count": len(products),
            "product_ids": [product.id for product in products]
        }
    )

    return products


@router.get("/search", response_model=list[ProductResponse])
def search_products(
    q: str = Query(..., min_length=1),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    search_pattern = f"%{q}%"

    products = db.query(Product).filter(
        Product.is_active == True,
        or_(
            Product.description.ilike(search_pattern),
            Product.stock_code.ilike(search_pattern),
            Product.category.ilike(search_pattern),
            Product.country.ilike(search_pattern)
        )
    ).order_by(
        Product.id.asc()
    ).offset(skip).limit(limit).all()

    log_event(
        db=db,
        event_type="product_searched",
        event_data={
            "query": q,
            "skip": skip,
            "limit": limit,
            "returned_count": len(products),
            "product_ids": [product.id for product in products],
            "results_preview": [
                {
                    "product_id": product.id,
                    "stock_code": product.stock_code,
                    "product_name": product.description,
                    "category": product.category,
                    "unit_price": safe_float(product.unit_price)
                }
                for product in products[:10]
            ]
        }
    )

    return products


@router.get("/categories")
def get_categories(
    db: Session = Depends(get_db)
):
    categories = db.query(Product.category).filter(
        Product.is_active == True,
        Product.category.isnot(None)
    ).distinct().all()

    category_list = [category[0] for category in categories if category[0]]

    log_event(
        db=db,
        event_type="categories_viewed",
        event_data={
            "categories_count": len(category_list),
            "categories": category_list
        }
    )

    return {
        "categories": category_list
    }


@router.get("/by-category/{category}", response_model=list[ProductResponse])
def get_products_by_category(
    category: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    products = db.query(Product).filter(
        Product.is_active == True,
        Product.category == category
    ).order_by(
        Product.id.asc()
    ).offset(skip).limit(limit).all()

    log_event(
        db=db,
        event_type="category_viewed",
        event_data={
            "category": category,
            "skip": skip,
            "limit": limit,
            "returned_count": len(products),
            "product_ids": [product.id for product in products]
        }
    )

    return products


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    log_event(
        db=db,
        event_type="product_viewed",
        product_id=product.id,
        event_data=product_to_event_data(product)
    )

    db.refresh(product)

    return product