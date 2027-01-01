from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.database import get_db
from app.auth.dependencies import require_admin
from app.models.user_model import User
from app.models.kafka_consumed_event import KafkaConsumedEvent


router = APIRouter(
    prefix="/admin/kafka",
    tags=["Kafka Monitoring"]
)


@router.get("/consumed-events")
def get_kafka_consumed_events(
    kafka_topic: str | None = Query(None),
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
    query = db.query(KafkaConsumedEvent)

    if kafka_topic:
        query = query.filter(KafkaConsumedEvent.kafka_topic == kafka_topic)

    if event_type:
        query = query.filter(KafkaConsumedEvent.event_type == event_type)

    if event_topic:
        query = query.filter(KafkaConsumedEvent.event_topic == event_topic)

    if user_id:
        query = query.filter(KafkaConsumedEvent.user_id == user_id)

    if customer_id:
        query = query.filter(KafkaConsumedEvent.customer_id == customer_id)

    if product_id:
        query = query.filter(KafkaConsumedEvent.product_id == product_id)

    if order_id:
        query = query.filter(KafkaConsumedEvent.order_id == order_id)

    if payment_id:
        query = query.filter(KafkaConsumedEvent.payment_id == payment_id)

    events = query.order_by(
        KafkaConsumedEvent.consumed_at.desc()
    ).limit(limit).all()

    return [
        {
            "id": event.id,
            "kafka_topic": event.kafka_topic,
            "kafka_partition": event.kafka_partition,
            "kafka_offset": event.kafka_offset,
            "kafka_key": event.kafka_key,
            "event_id": event.event_id,
            "event_type": event.event_type,
            "event_topic": event.event_topic,
            "user_id": event.user_id,
            "customer_id": event.customer_id,
            "product_id": event.product_id,
            "order_id": event.order_id,
            "payment_id": event.payment_id,
            "event_data": event.event_data,
            "raw_payload": event.raw_payload,
            "kafka_created_at": event.kafka_created_at,
            "consumed_at": event.consumed_at
        }
        for event in events
    ]


@router.get("/consumed-events/summary")
def get_kafka_consumed_events_summary(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    total_consumed_events = db.query(KafkaConsumedEvent).count()

    events_by_kafka_topic = db.query(
        KafkaConsumedEvent.kafka_topic,
        func.count(KafkaConsumedEvent.id)
    ).group_by(
        KafkaConsumedEvent.kafka_topic
    ).order_by(
        func.count(KafkaConsumedEvent.id).desc()
    ).all()

    events_by_type = db.query(
        KafkaConsumedEvent.event_type,
        func.count(KafkaConsumedEvent.id)
    ).group_by(
        KafkaConsumedEvent.event_type
    ).order_by(
        func.count(KafkaConsumedEvent.id).desc()
    ).all()

    events_by_customer = db.query(
        KafkaConsumedEvent.customer_id,
        func.count(KafkaConsumedEvent.id)
    ).filter(
        KafkaConsumedEvent.customer_id.isnot(None)
    ).group_by(
        KafkaConsumedEvent.customer_id
    ).order_by(
        func.count(KafkaConsumedEvent.id).desc()
    ).limit(10).all()

    latest_events = db.query(KafkaConsumedEvent).order_by(
        KafkaConsumedEvent.consumed_at.desc()
    ).limit(10).all()

    latest_offsets = db.query(
        KafkaConsumedEvent.kafka_topic,
        func.max(KafkaConsumedEvent.kafka_offset)
    ).group_by(
        KafkaConsumedEvent.kafka_topic
    ).all()

    return {
        "message": "Kafka consumed events summary generated successfully",
        "total_consumed_events": total_consumed_events,
        "events_by_kafka_topic": [
            {
                "kafka_topic": row[0],
                "count": row[1],
                "percentage": round((row[1] / total_consumed_events) * 100, 2)
                if total_consumed_events > 0 else 0
            }
            for row in events_by_kafka_topic
        ],
        "events_by_type": [
            {
                "event_type": row[0],
                "count": row[1]
            }
            for row in events_by_type
        ],
        "top_customers": [
            {
                "customer_id": row[0],
                "events_count": row[1]
            }
            for row in events_by_customer
        ],
        "latest_offsets": [
            {
                "kafka_topic": row[0],
                "latest_offset": row[1]
            }
            for row in latest_offsets
        ],
        "latest_events": [
            {
                "id": event.id,
                "kafka_topic": event.kafka_topic,
                "kafka_partition": event.kafka_partition,
                "kafka_offset": event.kafka_offset,
                "kafka_key": event.kafka_key,
                "event_id": event.event_id,
                "event_type": event.event_type,
                "event_topic": event.event_topic,
                "user_id": event.user_id,
                "customer_id": event.customer_id,
                "product_id": event.product_id,
                "order_id": event.order_id,
                "payment_id": event.payment_id,
                "event_data": event.event_data,
                "kafka_created_at": event.kafka_created_at,
                "consumed_at": event.consumed_at
            }
            for event in latest_events
        ]
    }