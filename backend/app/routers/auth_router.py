from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user_model import User
from app.schemas.auth_schema import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    CurrentUserResponse
)
from app.auth.auth_utils import hash_password, verify_password
from app.auth.jwt_handler import create_access_token
from app.auth.dependencies import get_current_user
from app.services.event_logger import log_event


router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)


@router.post("/register", response_model=CurrentUserResponse)
def register(
    user_data: RegisterRequest,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        log_event(
            db=db,
            event_type="user_registration_failed",
            user_id=existing_user.id,
            customer_id=existing_user.customer_id,
            event_data={
                "email": user_data.email,
                "username": user_data.username,
                "role": user_data.role,
                "reason": "email_already_registered"
            }
        )

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=user_data.role,
        customer_id=user_data.customer_id
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    log_event(
        db=db,
        event_type="user_registered",
        user_id=new_user.id,
        customer_id=new_user.customer_id,
        event_data={
            "user_id": new_user.id,
            "username": new_user.username,
            "email": new_user.email,
            "role": new_user.role,
            "customer_id": new_user.customer_id,
            "registration_status": "success"
        }
    )

    db.refresh(new_user)

    return new_user


@router.post("/login", response_model=TokenResponse)
def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user:
        log_event(
            db=db,
            event_type="user_login_failed",
            event_data={
                "email": login_data.email,
                "reason": "email_not_found",
                "login_status": "failed"
            }
        )

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(login_data.password, user.password_hash):
        log_event(
            db=db,
            event_type="user_login_failed",
            user_id=user.id,
            customer_id=user.customer_id,
            event_data={
                "user_id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role,
                "customer_id": user.customer_id,
                "reason": "invalid_password",
                "login_status": "failed"
            }
        )

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token_data = {
        "sub": str(user.id),
        "email": user.email,
        "role": user.role,
        "customer_id": user.customer_id
    }

    access_token = create_access_token(token_data)

    log_event(
        db=db,
        event_type="user_logged_in",
        user_id=user.id,
        customer_id=user.customer_id,
        event_data={
            "user_id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "customer_id": user.customer_id,
            "login_status": "success"
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=CurrentUserResponse)
def me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    log_event(
        db=db,
        event_type="current_user_checked",
        user_id=current_user.id,
        customer_id=current_user.customer_id,
        event_data={
            "user_id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "role": current_user.role,
            "customer_id": current_user.customer_id,
            "check_status": "success"
        }
    )

    return current_user