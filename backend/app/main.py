from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import engine
from app.database.base import Base

from app.models.user_model import User
from app.models.product_model import Product
from app.models.cart_model import Cart
from app.models.cart_item_model import CartItem
from app.models.order_model import Order
from app.models.order_item_model import OrderItem
from app.models.payment_model import Payment
from app.models.platform_event import PlatformEvent

from app.routers.auth_router import router as auth_router
from app.routers.user_router import router as user_router
from app.routers.product_router import router as product_router
from app.routers.client_router import router as client_router
from app.routers.admin_router import router as admin_router
from app.routers.cart_router import router as cart_router
from app.routers.order_router import router as order_router
from app.routers.payment_router import router as payment_router
from app.routers.agent_router import router as agent_router
from app.routers.event_router import router as event_router
from app.routers.kafka_admin_router import router as kafka_admin_router
from app.routers.pipeline_router import router as pipeline_router
from app.routers import ml_data_router

app = FastAPI(
    title="SmartCommerce Web Platform API",
    description="Backend métier pour la plateforme e-commerce SmartCommerce AI",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)


app.include_router(auth_router)
app.include_router(user_router)
app.include_router(product_router)
app.include_router(client_router)
app.include_router(admin_router)
app.include_router(cart_router)
app.include_router(order_router)
app.include_router(payment_router)
app.include_router(agent_router)
app.include_router(event_router)
app.include_router(kafka_admin_router)
app.include_router(pipeline_router)
app.include_router(ml_data_router.router)

@app.get("/")
def root():
    return {
        "message": "SmartCommerce Web Platform Backend is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "OK",
        "service": "SmartCommerce Web Platform API"
    }


@app.get("/db-test")
def test_database():
    try:
        with engine.connect():
            return {
                "status": "OK",
                "message": "Database connection successful"
            }
    except Exception as e:
        return {
            "status": "ERROR",
            "message": str(e)
        }


@app.get("/routes-debug")
def routes_debug():
    return [
        {
            "path": route.path,
            "name": route.name,
            "methods": list(route.methods)
        }
        for route in app.routes
    ]