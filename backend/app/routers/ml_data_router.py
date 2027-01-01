import os

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user_model import User
from app.auth.dependencies import require_admin
from app.services.ml_dataset_export_service import generate_all_ml_training_csvs
from app.services.event_logger import log_event


router = APIRouter(
    prefix="/admin/ml-data",
    tags=["ML Training Data"]
)


INTERNAL_API_KEY = os.environ["INTERNAL_API_KEY"]


def verify_internal_api_key(
    x_internal_api_key: str | None = Header(default=None)
):
    if x_internal_api_key != INTERNAL_API_KEY:
        raise HTTPException(
            status_code=403,
            detail="Invalid internal API key"
        )

    return True


def build_success_response(result):
    return {
        "status": "success",
        "message": "ML training CSV files generated successfully",
        "data": result
    }


def build_error_response(error_message: str):
    return {
        "status": "error",
        "message": "Erreur lors de la génération des CSV ML.",
        "error": error_message
    }


def log_ml_export_event(db: Session, user_id=None, customer_id=None, result=None):
    if not result:
        return

    log_event(
        db=db,
        event_type="ml_training_csv_generated",
        event_topic="admin_events",
        user_id=user_id,
        customer_id=customer_id,
        event_data={
            "generated_at": result.get("generated_at"),
            "export_dir": result.get("export_dir"),
            "exports": {
                key: {
                    "rows": value.get("rows"),
                    "status": value.get("status"),
                    "file_path": value.get("file_path")
                }
                for key, value in result.get("exports", {}).items()
            }
        }
    )


@router.post("/generate-csv")
def generate_ml_training_csv(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    try:
        result = generate_all_ml_training_csvs(db)

        try:
            log_ml_export_event(
                db=db,
                user_id=current_user.id,
                customer_id=current_user.customer_id,
                result=result
            )
        except Exception as log_error:
            print("=" * 100)
            print("[ML CSV EVENT LOG ERROR]")
            print(str(log_error))
            print("=" * 100)

        return build_success_response(result)

    except Exception as e:
        db.rollback()

        print("=" * 100)
        print("[ML CSV GENERATION ERROR]")
        print(str(e))
        print("=" * 100)

        return build_error_response(str(e))


@router.post("/internal/generate-csv")
def generate_ml_training_csv_internal(
    authorized: bool = Depends(verify_internal_api_key),
    db: Session = Depends(get_db)
):
    try:
        result = generate_all_ml_training_csvs(db)

        try:
            log_event(
                db=db,
                event_type="ml_training_csv_generated_by_airflow",
                event_topic="admin_events",
                user_id=None,
                customer_id=None,
                event_data={
                    "triggered_by": "airflow",
                    "generated_at": result.get("generated_at"),
                    "export_dir": result.get("export_dir"),
                    "exports": {
                        key: {
                            "rows": value.get("rows"),
                            "status": value.get("status"),
                            "file_path": value.get("file_path")
                        }
                        for key, value in result.get("exports", {}).items()
                    }
                }
            )
        except Exception as log_error:
            print("=" * 100)
            print("[ML CSV INTERNAL EVENT LOG ERROR]")
            print(str(log_error))
            print("=" * 100)

        return {
            "status": "success",
            "message": "ML training CSV files generated successfully from internal pipeline",
            "triggered_by": "airflow_or_internal_scheduler",
            "data": result
        }

    except Exception as e:
        db.rollback()

        print("=" * 100)
        print("[ML CSV INTERNAL GENERATION ERROR]")
        print(str(e))
        print("=" * 100)

        return {
            "status": "error",
            "message": "Erreur lors de la génération interne des CSV ML.",
            "error": str(e)
        }
