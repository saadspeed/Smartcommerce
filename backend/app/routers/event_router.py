from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.services.event_logger import log_event


router = APIRouter(
    prefix="/events",
    tags=["Events"]
)


@router.post("/test")
def test_event_logger(db: Session = Depends(get_db)):
    event = log_event(
        db=db,
        event_type="test_event",
        user_id=1,
        customer_id="TEST_CUSTOMER",
        event_data={
            "message": "Premier test du système d'événements",
            "source": "FastAPI"
        }
    )

    return {
        "message": "Événement enregistré avec succès",
        "event_id": event.id,
        "event_type": event.event_type,
        "user_id": event.user_id,
        "customer_id": event.customer_id,
        "event_data": event.event_data,
        "created_at": event.created_at
    }