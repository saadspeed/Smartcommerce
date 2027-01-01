from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.database import get_db

from app.models.user_model import User
from app.models.product_model import Product
from app.models.order_model import Order
from app.models.payment_model import Payment
from app.models.order_item_model import OrderItem
from app.models.platform_event import PlatformEvent

from app.auth.dependencies import require_admin
from app.services.event_logger import log_event
from app.events.event_topics import ALL_EVENT_TOPICS


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


@router.get("/dashboard")
def admin_dashboard(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_clients = db.query(User).filter(User.role == "client").count()
    total_admins = db.query(User).filter(User.role == "admin").count()

    total_products = db.query(Product).count()
    active_products = db.query(Product).filter(Product.is_active == True).count()

    total_orders = db.query(Order).count()
    pending_orders = db.query(Order).filter(Order.status == "pending").count()
    paid_orders = db.query(Order).filter(Order.status == "paid").count()
    review_orders = db.query(Order).filter(Order.status == "review").count()
    blocked_orders = db.query(Order).filter(Order.status == "blocked").count()

    total_payments = db.query(Payment).count()
    accepted_payments = db.query(Payment).filter(Payment.status == "accepted").count()
    review_payments = db.query(Payment).filter(Payment.status == "review").count()
    blocked_payments = db.query(Payment).filter(Payment.status == "blocked").count()

    total_revenue = db.query(
        func.coalesce(func.sum(Payment.amount), 0)
    ).filter(
        Payment.status == "accepted"
    ).scalar()

    fraud_alerts = db.query(Payment).filter(
        Payment.status.in_(["review", "blocked"])
    ).count()

    total_events = db.query(PlatformEvent).count()

    log_event(
        db=db,
        event_type="admin_dashboard_viewed",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        event_data={
            "admin_id": current_user.id,
            "admin_email": current_user.email,
            "total_users": total_users,
            "total_products": total_products,
            "total_orders": total_orders,
            "total_payments": total_payments,
            "total_events": total_events
        }
    )

    return {
        "message": "Bienvenue dans l'espace administrateur",
        "admin": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "role": current_user.role
        },
        "kpis": {
            "total_users": total_users,
            "total_clients": total_clients,
            "total_admins": total_admins,
            "total_products": total_products,
            "active_products": active_products,
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "paid_orders": paid_orders,
            "review_orders": review_orders,
            "blocked_orders": blocked_orders,
            "total_payments": total_payments,
            "accepted_payments": accepted_payments,
            "review_payments": review_payments,
            "blocked_payments": blocked_payments,
            "fraud_alerts": fraud_alerts,
            "total_revenue": float(total_revenue),
            "total_events": total_events
        }
    }


@router.get("/event-topics")
def get_admin_event_topics(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    total_events = db.query(PlatformEvent).count()

    topic_counts_query = db.query(
        PlatformEvent.event_topic,
        func.count(PlatformEvent.id)
    ).group_by(
        PlatformEvent.event_topic
    ).all()

    topic_counts = {
        row[0]: row[1]
        for row in topic_counts_query
        if row[0] is not None
    }

    null_topic_count = db.query(PlatformEvent).filter(
        PlatformEvent.event_topic.is_(None)
    ).count()

    topics = []

    for topic in ALL_EVENT_TOPICS:
        count = topic_counts.get(topic, 0)

        topics.append({
            "topic": topic,
            "events_count": count,
            "percentage": round((count / total_events) * 100, 2) if total_events > 0 else 0,
            "status": "ready" if count > 0 else "empty",
            "description": get_topic_description(topic)
        })

    latest_events_by_topic = {}

    for topic in ALL_EVENT_TOPICS:
        latest_event = db.query(PlatformEvent).filter(
            PlatformEvent.event_topic == topic
        ).order_by(
            PlatformEvent.created_at.desc()
        ).first()

        if latest_event:
            latest_events_by_topic[topic] = {
                "id": latest_event.id,
                "event_type": latest_event.event_type,
                "user_id": latest_event.user_id,
                "customer_id": latest_event.customer_id,
                "product_id": latest_event.product_id,
                "order_id": latest_event.order_id,
                "payment_id": latest_event.payment_id,
                "event_data": latest_event.event_data,
                "created_at": latest_event.created_at
            }
        else:
            latest_events_by_topic[topic] = None

    return {
        "message": "Kafka topics preview generated successfully",
        "kafka_ready": True,
        "total_events": total_events,
        "topics_count": len(ALL_EVENT_TOPICS),
        "null_topic_count": null_topic_count,
        "topics": topics,
        "latest_events_by_topic": latest_events_by_topic
    }


def get_topic_description(topic: str) -> str:
    descriptions = {
        "user_events": "Événements liés aux comptes, connexions, inscriptions et vérifications utilisateur.",
        "product_events": "Événements liés au catalogue, recherches, catégories et consultations de produits.",
        "cart_events": "Événements liés au panier : ajout, modification, suppression et vidage.",
        "order_events": "Événements liés aux commandes créées ou supprimées.",
        "payment_events": "Événements liés aux paiements réalisés sur la plateforme.",
        "fraud_events": "Événements liés aux analyses fraude, scores de risque et alertes suspectes.",
        "agent_events": "Événements liés aux agents IA : recommandation, NLP, SmartBI, churn et multi-agents.",
        "admin_events": "Événements liés aux actions réalisées dans l’espace administrateur.",
        "platform_events": "Événements génériques ou non encore classés dans un topic spécifique."
    }

    return descriptions.get(topic, "Topic Kafka générique de la plateforme.")


@router.get("/events")
def get_admin_events(
    event_type: str | None = Query(None),
    event_topic: str | None = Query(None),
    user_id: int | None = Query(None),
    customer_id: str | None = Query(None),
    product_id: int | None = Query(None),
    order_id: int | None = Query(None),
    payment_id: int | None = Query(None),
    limit: int = Query(100, ge=1, le=500),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(PlatformEvent)

    if event_type:
        query = query.filter(PlatformEvent.event_type == event_type)

    if event_topic:
        query = query.filter(PlatformEvent.event_topic == event_topic)

    if user_id:
        query = query.filter(PlatformEvent.user_id == user_id)

    if customer_id:
        query = query.filter(PlatformEvent.customer_id == customer_id)

    if product_id:
        query = query.filter(PlatformEvent.product_id == product_id)

    if order_id:
        query = query.filter(PlatformEvent.order_id == order_id)

    if payment_id:
        query = query.filter(PlatformEvent.payment_id == payment_id)

    events = query.order_by(
        PlatformEvent.created_at.desc()
    ).limit(limit).all()

    return [
        {
            "id": event.id,
            "event_type": event.event_type,
            "event_topic": event.event_topic,
            "user_id": event.user_id,
            "customer_id": event.customer_id,
            "product_id": event.product_id,
            "order_id": event.order_id,
            "payment_id": event.payment_id,
            "event_data": event.event_data,
            "created_at": event.created_at
        }
        for event in events
    ]


@router.get("/events/summary")
def get_admin_events_summary(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    total_events = db.query(PlatformEvent).count()

    events_by_type = db.query(
        PlatformEvent.event_type,
        func.count(PlatformEvent.id)
    ).group_by(
        PlatformEvent.event_type
    ).order_by(
        func.count(PlatformEvent.id).desc()
    ).all()

    events_by_topic = db.query(
        PlatformEvent.event_topic,
        func.count(PlatformEvent.id)
    ).group_by(
        PlatformEvent.event_topic
    ).order_by(
        func.count(PlatformEvent.id).desc()
    ).all()

    latest_events = db.query(PlatformEvent).order_by(
        PlatformEvent.created_at.desc()
    ).limit(10).all()

    return {
        "total_events": total_events,
        "events_by_type": [
            {
                "event_type": row[0],
                "count": row[1]
            }
            for row in events_by_type
        ],
        "events_by_topic": [
            {
                "event_topic": row[0],
                "count": row[1]
            }
            for row in events_by_topic
        ],
        "latest_events": [
            {
                "id": event.id,
                "event_type": event.event_type,
                "event_topic": event.event_topic,
                "user_id": event.user_id,
                "customer_id": event.customer_id,
                "product_id": event.product_id,
                "order_id": event.order_id,
                "payment_id": event.payment_id,
                "event_data": event.event_data,
                "created_at": event.created_at
            }
            for event in latest_events
        ]
    }


@router.get("/customers")
def get_customers(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    customers = db.query(User).filter(User.role == "client").all()

    return [
        {
            "id": customer.id,
            "username": customer.username,
            "email": customer.email,
            "role": customer.role,
            "customer_id": customer.customer_id,
            "created_at": customer.created_at
        }
        for customer in customers
    ]


@router.get("/products")
def get_admin_products(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    products = db.query(Product).order_by(Product.id.asc()).all()

    return [
        {
            "id": product.id,
            "stock_code": product.stock_code,
            "description": product.description,
            "unit_price": product.unit_price,
            "country": product.country,
            "category": product.category,
            "image_url": product.image_url,
            "is_active": product.is_active,
            "created_at": product.created_at
        }
        for product in products
    ]


@router.get("/orders")
def get_admin_orders(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()

    return [
        {
            "id": order.id,
            "user_id": order.user_id,
            "customer_id": order.customer_id,
            "total_amount": order.total_amount,
            "status": order.status,
            "created_at": order.created_at
        }
        for order in orders
    ]


@router.get("/payments")
def get_admin_payments(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    payments = db.query(Payment).order_by(Payment.created_at.desc()).all()

    return [
        {
            "id": payment.id,
            "order_id": payment.order_id,
            "amount": payment.amount,
            "payment_method": payment.payment_method,
            "status": payment.status,
            "fraud_score": payment.fraud_score,
            "risk_level": payment.risk_level,
            "created_at": payment.created_at
        }
        for payment in payments
    ]


@router.get("/fraud-alerts")
def get_fraud_alerts(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    alerts = db.query(Payment).filter(
        Payment.status.in_(["review", "blocked"])
    ).order_by(
        Payment.created_at.desc()
    ).all()

    return [
        {
            "payment_id": payment.id,
            "order_id": payment.order_id,
            "amount": payment.amount,
            "payment_method": payment.payment_method,
            "status": payment.status,
            "fraud_score": payment.fraud_score,
            "risk_level": payment.risk_level,
            "created_at": payment.created_at
        }
        for payment in alerts
    ]


@router.delete("/orders/{order_id}")
def delete_admin_order(
    order_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order_info = {
        "order_id": order.id,
        "user_id": order.user_id,
        "customer_id": order.customer_id,
        "total_amount": order.total_amount,
        "status": order.status,
        "created_at": order.created_at
    }

    deleted_payments_count = db.query(Payment).filter(
        Payment.order_id == order_id
    ).delete()

    deleted_items_count = db.query(OrderItem).filter(
        OrderItem.order_id == order_id
    ).delete()

    db.delete(order)
    db.commit()

    log_event(
        db=db,
        event_type="admin_order_deleted",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        order_id=order_id,
        event_data={
            "admin_id": current_user.id,
            "admin_email": current_user.email,
            "deleted_order": order_info,
            "deleted_payments_count": deleted_payments_count,
            "deleted_items_count": deleted_items_count
        }
    )

    return {
        "message": "Order deleted successfully",
        "order_id": order_id,
        "deleted_payments_count": deleted_payments_count,
        "deleted_items_count": deleted_items_count
    }