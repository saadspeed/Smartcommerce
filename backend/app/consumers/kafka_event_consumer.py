import json
from datetime import datetime

from kafka import KafkaConsumer
from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.events.event_topics import ALL_EVENT_TOPICS
from app.models.kafka_consumed_event import KafkaConsumedEvent


KAFKA_BOOTSTRAP_SERVERS = "localhost:9092"
CONSUMER_GROUP_ID = "smartcommerce_event_consumer_group"


def json_deserializer(value):
    try:
        return json.loads(value.decode("utf-8"))
    except Exception:
        return {
            "raw_value": value.decode("utf-8", errors="ignore")
        }


def key_deserializer(key):
    try:
        return key.decode("utf-8") if key else None
    except Exception:
        return None


def create_consumer():
    consumer = KafkaConsumer(
        *ALL_EVENT_TOPICS,
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        group_id=CONSUMER_GROUP_ID,
        auto_offset_reset="latest",
        enable_auto_commit=True,
        value_deserializer=json_deserializer,
        key_deserializer=key_deserializer
    )

    return consumer


def save_consumed_event(db: Session, message):
    event = message.value or {}

    existing_event = db.query(KafkaConsumedEvent).filter(
        KafkaConsumedEvent.kafka_topic == message.topic,
        KafkaConsumedEvent.kafka_partition == message.partition,
        KafkaConsumedEvent.kafka_offset == message.offset
    ).first()

    if existing_event:
        return existing_event

    consumed_event = KafkaConsumedEvent(
        kafka_topic=message.topic,
        kafka_partition=message.partition,
        kafka_offset=message.offset,
        kafka_key=message.key,

        event_id=event.get("event_id"),
        event_type=event.get("event_type"),
        event_topic=event.get("event_topic"),

        user_id=event.get("user_id"),
        customer_id=event.get("customer_id"),
        product_id=event.get("product_id"),
        order_id=event.get("order_id"),
        payment_id=event.get("payment_id"),

        event_data=event.get("event_data", {}),
        raw_payload=event,
        kafka_created_at=event.get("created_at")
    )

    db.add(consumed_event)
    db.commit()
    db.refresh(consumed_event)

    return consumed_event


def print_event(message, consumed_event_id=None):
    event = message.value or {}

    print("=" * 100)
    print("[SMARTCOMMERCE KAFKA CONSUMER]")
    print(f"Received At       : {datetime.now().isoformat(timespec='seconds')}")
    print(f"Stored DB ID      : {consumed_event_id}")
    print(f"Topic             : {message.topic}")
    print(f"Partition         : {message.partition}")
    print(f"Offset            : {message.offset}")
    print(f"Key               : {message.key}")

    print("-" * 100)
    print(f"Event ID          : {event.get('event_id')}")
    print(f"Event Type        : {event.get('event_type')}")
    print(f"Event Topic       : {event.get('event_topic')}")
    print(f"User ID           : {event.get('user_id')}")
    print(f"Customer ID       : {event.get('customer_id')}")
    print(f"Product ID        : {event.get('product_id')}")
    print(f"Order ID          : {event.get('order_id')}")
    print(f"Payment ID        : {event.get('payment_id')}")
    print(f"Kafka Created At  : {event.get('created_at')}")

    print("-" * 100)
    print("Event Data:")
    print(json.dumps(event.get("event_data", {}), indent=4, ensure_ascii=False))
    print("=" * 100)


def run_consumer():
    print("=" * 100)
    print("SmartCommerce Kafka Consumer started")
    print(f"Bootstrap servers : {KAFKA_BOOTSTRAP_SERVERS}")
    print(f"Consumer group    : {CONSUMER_GROUP_ID}")
    print("Subscribed topics :")
    for topic in ALL_EVENT_TOPICS:
        print(f" - {topic}")
    print("=" * 100)
    print("En attente des nouveaux événements Kafka...")
    print("Chaque événement consommé sera stocké dans PostgreSQL table kafka_consumed_events.")
    print("CTRL + C pour arrêter.")
    print("=" * 100)

    consumer = create_consumer()

    try:
        for message in consumer:
            db = SessionLocal()

            try:
                consumed_event = save_consumed_event(db, message)
                print_event(message, consumed_event_id=consumed_event.id)

            except Exception as e:
                print("=" * 100)
                print("[KAFKA CONSUMER DATABASE ERROR]")
                print(str(e))
                print("=" * 100)

            finally:
                db.close()

    except KeyboardInterrupt:
        print("\nArrêt manuel du Kafka Consumer.")

    except Exception as e:
        print("=" * 100)
        print("[KAFKA CONSUMER ERROR]")
        print(str(e))
        print("=" * 100)

    finally:
        consumer.close()
        print("Kafka Consumer fermé proprement.")


if __name__ == "__main__":
    run_consumer()