from typing import Optional, Dict, Any

from sqlalchemy.orm import Session

from app.models.platform_event import PlatformEvent


def log_event(
    db: Session,
    event_type: str,
    user_id: Optional[int] = None,
    customer_id: Optional[str] = None,
    product_id: Optional[int] = None,
    order_id: Optional[int] = None,
    payment_id: Optional[int] = None,
    event_data: Optional[Dict[str, Any]] = None,
    event_topic: Optional[str] = None
) -> Optional[PlatformEvent]:
    """
    Enregistre un événement applicatif dans la table platform_events.

    Cette fonction est utilisée avant Kafka et après Kafka pour garder une trace
    des actions importantes de la plateforme :
    - connexion utilisateur
    - consultation produits
    - ajout panier
    - création commande
    - paiement
    - fraude
    - agents IA
    - SmartBI
    - pipeline analytics

    event_topic permet de préparer la compatibilité avec Kafka :
    user_events, product_events, cart_events, order_events,
    payment_events, fraud_events, agent_events, admin_events, platform_events.
    """

    try:
        event = PlatformEvent(
            event_type=event_type,
            event_topic=event_topic,
            user_id=user_id,
            customer_id=customer_id,
            product_id=product_id,
            order_id=order_id,
            payment_id=payment_id,
            event_data=event_data or {}
        )

        db.add(event)
        db.commit()
        db.refresh(event)

        return event

    except Exception as e:
        db.rollback()
        print("=" * 100)
        print("[EVENT LOGGER ERROR]")
        print(str(e))
        print("=" * 100)

        return None