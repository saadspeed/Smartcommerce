from fastapi import APIRouter, Depends

from app.models.user_model import User
from app.auth.dependencies import require_client

router = APIRouter(
    prefix="/client",
    tags=["Client"]
)


@router.get("/profile")
def client_profile(current_user: User = Depends(require_client)):
    return {
        "message": "Bienvenue dans l'espace client",
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "role": current_user.role,
            "customer_id": current_user.customer_id
        }
    }