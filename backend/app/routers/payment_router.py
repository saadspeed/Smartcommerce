from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db

from app.models.user_model import User
from app.models.order_model import Order
from app.models.payment_model import Payment

from app.schemas.payment_schema import PaymentCreate, PaymentResponse
from app.auth.dependencies import require_client
from app.agents_client.multi_agent_client import call_fraud_agent
from app.services.event_logger import log_event


router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


ALLOWED_PAYMENT_METHODS = [
    "TRANSFER",
    "CASH_OUT",
    "PAYMENT",
    "DEBIT",
    "CASH_IN"
]


def extract_fraud_result(agent_response: dict) -> dict:
    """
    Extrait le résultat du Fraud Agent.
    Le Fraud Agent retourne normalement :
    - fraud_probability
    - hybrid_score
    - risk_level
    - prediction
    """

    if not agent_response or agent_response.get("status") == "error":
        return {
            "fraud_score": None,
            "risk_level": "Fraud Agent unavailable",
            "payment_status": "review"
        }

    data = agent_response.get("data", {})

    fraud_probability = data.get("fraud_probability")
    hybrid_score = data.get("hybrid_score")
    risk_level = data.get("risk_level", "Unknown Risk")

    if fraud_probability is not None:
        fraud_score = float(fraud_probability)
    elif hybrid_score is not None:
        fraud_score = float(hybrid_score)
    else:
        fraud_score = None

    if fraud_score is None:
        payment_status = "review"
    elif fraud_score >= 0.80:
        payment_status = "blocked"
    elif fraud_score >= 0.50:
        payment_status = "review"
    else:
        payment_status = "accepted"

    return {
        "fraud_score": fraud_score,
        "risk_level": risk_level,
        "payment_status": payment_status
    }


def is_fraud_detected(fraud_result: dict) -> bool:
    fraud_score = fraud_result.get("fraud_score")
    risk_level = str(fraud_result.get("risk_level", "")).lower()
    payment_status = fraud_result.get("payment_status")

    if payment_status in ["review", "blocked"]:
        return True

    if fraud_score is not None and fraud_score >= 0.50:
        return True

    if "high" in risk_level or "critical" in risk_level or "fraud" in risk_level:
        return True

    return False


@router.post("/checkout", response_model=PaymentResponse)
def checkout_payment(
    payment_data: PaymentCreate,
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    if payment_data.payment_method not in ALLOWED_PAYMENT_METHODS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid payment_method. Allowed values are: {ALLOWED_PAYMENT_METHODS}"
        )

    order = db.query(Order).filter(
        Order.id == payment_data.order_id,
        Order.user_id == current_user.id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.status != "pending":
        raise HTTPException(
            status_code=400,
            detail=f"Order cannot be paid because its status is '{order.status}'"
        )

    existing_payment = db.query(Payment).filter(
        Payment.order_id == order.id
    ).first()

    if existing_payment:
        raise HTTPException(
            status_code=400,
            detail="Payment already exists for this order"
        )

    agent_response = call_fraud_agent(
        order_id=order.id,
        customer_id=current_user.customer_id,
        amount=order.total_amount,
        payment_method=payment_data.payment_method
    )

    fraud_result = extract_fraud_result(agent_response)

    payment = Payment(
        order_id=order.id,
        amount=order.total_amount,
        payment_method=payment_data.payment_method,
        status=fraud_result["payment_status"],
        fraud_score=fraud_result["fraud_score"],
        risk_level=fraud_result["risk_level"]
    )

    db.add(payment)

    if fraud_result["payment_status"] == "accepted":
        order.status = "paid"
    elif fraud_result["payment_status"] == "review":
        order.status = "review"
    elif fraud_result["payment_status"] == "blocked":
        order.status = "blocked"

    db.commit()
    db.refresh(payment)
    db.refresh(order)

    log_event(
        db=db,
        event_type="payment_done",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        order_id=order.id,
        payment_id=payment.id,
        event_data={
            "payment_id": payment.id,
            "order_id": order.id,
            "customer_id": current_user.customer_id,
            "amount": payment.amount,
            "payment_method": payment.payment_method,
            "payment_status": payment.status,
            "order_status": order.status,
            "fraud_score": payment.fraud_score,
            "risk_level": payment.risk_level
        }
    )

    log_event(
        db=db,
        event_type="fraud_checked",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        order_id=order.id,
        payment_id=payment.id,
        event_data={
            "payment_id": payment.id,
            "order_id": order.id,
            "customer_id": current_user.customer_id,
            "amount": payment.amount,
            "payment_method": payment.payment_method,
            "fraud_score": fraud_result["fraud_score"],
            "risk_level": fraud_result["risk_level"],
            "payment_status": fraud_result["payment_status"],
            "agent_status": agent_response.get("status") if agent_response else None,
            "agent_response": agent_response
        }
    )

    if is_fraud_detected(fraud_result):
        log_event(
            db=db,
            event_type="fraud_detected",
            user_id=current_user.id,
            customer_id=current_user.customer_id,
            order_id=order.id,
            payment_id=payment.id,
            event_data={
                "payment_id": payment.id,
                "order_id": order.id,
                "customer_id": current_user.customer_id,
                "amount": payment.amount,
                "payment_method": payment.payment_method,
                "fraud_score": fraud_result["fraud_score"],
                "risk_level": fraud_result["risk_level"],
                "payment_status": fraud_result["payment_status"],
                "action": "payment_blocked" if fraud_result["payment_status"] == "blocked" else "manual_review_required"
            }
        )

    db.refresh(payment)

    return payment


@router.get("/", response_model=list[PaymentResponse])
def get_my_payments(
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    payments = db.query(Payment).join(
        Order,
        Payment.order_id == Order.id
    ).filter(
        Order.user_id == current_user.id
    ).order_by(
        Payment.created_at.desc()
    ).all()

    return payments


@router.get("/{payment_id}", response_model=PaymentResponse)
def get_payment_detail(
    payment_id: int,
    current_user: User = Depends(require_client),
    db: Session = Depends(get_db)
):
    payment = db.query(Payment).join(
        Order,
        Payment.order_id == Order.id
    ).filter(
        Payment.id == payment_id,
        Order.user_id == current_user.id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    return payment