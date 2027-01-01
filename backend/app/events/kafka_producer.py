import json
from datetime import datetime, date
from decimal import Decimal

from fastapi.encoders import jsonable_encoder
from kafka import KafkaProducer


KAFKA_ENABLED = True
KAFKA_BOOTSTRAP_SERVERS = "localhost:9092"

_producer = None


def get_kafka_producer():
    global _producer

    if _producer is not None:
        return _producer

    _producer = KafkaProducer(
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        value_serializer=lambda value: json.dumps(
            value,
            ensure_ascii=False,
            default=json_serializer
        ).encode("utf-8"),
        key_serializer=lambda key: str(key).encode("utf-8") if key is not None else None,
        retries=3,
        linger_ms=10
    )

    return _producer


def json_serializer(obj):
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()

    if isinstance(obj, Decimal):
        return float(obj)

    return str(obj)


def build_kafka_payload(event) -> dict:
    return jsonable_encoder({
        "event_id": event.id,
        "event_type": event.event_type,
        "event_topic": event.event_topic,
        "user_id": event.user_id,
        "customer_id": event.customer_id,
        "product_id": event.product_id,
        "order_id": event.order_id,
        "payment_id": event.payment_id,
        "event_data": event.event_data,
        "created_at": event.created_at
    })


def build_kafka_key(event) -> str:
    if event.customer_id:
        return f"customer:{event.customer_id}"

    if event.user_id:
        return f"user:{event.user_id}"

    if event.order_id:
        return f"order:{event.order_id}"

    if event.payment_id:
        return f"payment:{event.payment_id}"

    return f"event:{event.id}"


def publish_event(event):
    payload = build_kafka_payload(event)
    topic = event.event_topic or "platform_events"
    key = build_kafka_key(event)

    if not KAFKA_ENABLED:
        print("=" * 80)
        print("[MOCK KAFKA PRODUCER]")
        print(f"Topic: {topic}")
        print(f"Key: {key}")
        print(f"Event Type: {event.event_type}")
        print(f"Payload: {payload}")
        print("=" * 80)

        return {
            "status": "mocked",
            "topic": topic,
            "key": key,
            "event_type": event.event_type,
            "event_id": event.id
        }

    try:
        producer = get_kafka_producer()

        future = producer.send(
            topic=topic,
            key=key,
            value=payload
        )

        result = future.get(timeout=10)
        producer.flush()

        print("=" * 80)
        print("[REAL KAFKA PRODUCER]")
        print(f"Topic: {topic}")
        print(f"Partition: {result.partition}")
        print(f"Offset: {result.offset}")
        print(f"Key: {key}")
        print(f"Event Type: {event.event_type}")
        print("=" * 80)

        return {
            "status": "sent",
            "topic": topic,
            "partition": result.partition,
            "offset": result.offset,
            "key": key,
            "event_type": event.event_type,
            "event_id": event.id
        }

    except Exception as e:
        print("=" * 80)
        print("[KAFKA PRODUCER ERROR]")
        print(f"Topic: {topic}")
        print(f"Event Type: {event.event_type}")
        print(f"Error: {e}")
        print("=" * 80)

        return {
            "status": "error",
            "topic": topic,
            "event_type": event.event_type,
            "event_id": event.id,
            "error": str(e)
        }