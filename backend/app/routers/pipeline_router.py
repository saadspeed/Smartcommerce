import os

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database.database import get_db
from app.auth.dependencies import require_admin
from app.models.user_model import User
from app.batch.analytics_batch_job import run_analytics_batch_job


router = APIRouter(
    tags=["Analytics Pipeline"]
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


@router.post("/admin/pipeline/run-analytics")
def run_analytics_pipeline(
    current_user: User = Depends(require_admin)
):
    run_analytics_batch_job()

    return {
        "message": "Analytics batch job executed successfully",
        "status": "success",
        "triggered_by": {
            "user_id": current_user.id,
            "email": current_user.email,
            "role": current_user.role
        }
    }


@router.post("/internal/pipeline/run-analytics")
def run_analytics_pipeline_internal(
    authorized: bool = Depends(verify_internal_api_key)
):
    run_analytics_batch_job()

    return {
        "message": "Analytics batch job executed successfully from internal pipeline",
        "status": "success",
        "triggered_by": "airflow_or_internal_scheduler"
    }


@router.get("/admin/pipeline/analytics-summary")
def get_analytics_summary(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    topic_summary = db.execute(text("""
        SELECT 
            kafka_topic,
            events_count,
            percentage,
            first_consumed_at,
            last_consumed_at,
            updated_at
        FROM analytics_event_topic_summary
        ORDER BY events_count DESC;
    """)).mappings().all()

    type_summary = db.execute(text("""
        SELECT 
            event_type,
            event_topic,
            events_count,
            first_consumed_at,
            last_consumed_at,
            updated_at
        FROM analytics_event_type_summary
        ORDER BY events_count DESC;
    """)).mappings().all()

    customer_activity = db.execute(text("""
        SELECT
            customer_id,
            user_id,
            total_events,
            cart_events,
            order_events,
            payment_events,
            fraud_events,
            agent_events,
            product_events,
            user_events,
            first_activity_at,
            last_activity_at,
            updated_at
        FROM analytics_customer_activity_summary
        ORDER BY total_events DESC
        LIMIT 20;
    """)).mappings().all()

    latest_offsets = db.execute(text("""
        SELECT
            kafka_topic,
            kafka_partition,
            latest_offset,
            latest_event_type,
            latest_event_id,
            latest_consumed_at,
            updated_at
        FROM analytics_latest_offsets
        ORDER BY kafka_topic ASC;
    """)).mappings().all()

    latest_pipeline_runs = db.execute(text("""
        SELECT
            id,
            job_name,
            status,
            source_table,
            target_tables,
            total_source_events,
            started_at,
            finished_at,
            duration_seconds,
            error_message
        FROM pipeline_run_logs
        ORDER BY started_at DESC
        LIMIT 10;
    """)).mappings().all()

    total_source_events = db.execute(text("""
        SELECT COUNT(*) FROM kafka_consumed_events;
    """)).scalar() or 0

    total_pipeline_runs = db.execute(text("""
        SELECT COUNT(*) FROM pipeline_run_logs;
    """)).scalar() or 0

    last_successful_run = db.execute(text("""
        SELECT finished_at
        FROM pipeline_run_logs
        WHERE status = 'success'
        ORDER BY finished_at DESC
        LIMIT 1;
    """)).scalar()

    return {
        "message": "Analytics summary generated successfully",
        "kpis": {
            "total_source_events": total_source_events,
            "total_pipeline_runs": total_pipeline_runs,
            "last_successful_run": last_successful_run,
            "topics_count": len(topic_summary),
            "event_types_count": len(type_summary),
            "active_customers_count": len(customer_activity)
        },
        "topic_summary": [dict(row) for row in topic_summary],
        "type_summary": [dict(row) for row in type_summary],
        "customer_activity": [dict(row) for row in customer_activity],
        "latest_offsets": [dict(row) for row in latest_offsets],
        "latest_pipeline_runs": [dict(row) for row in latest_pipeline_runs]
    }


@router.get("/admin/pipeline/runs")
def get_pipeline_runs(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    runs = db.execute(text("""
        SELECT
            id,
            job_name,
            status,
            source_table,
            target_tables,
            total_source_events,
            started_at,
            finished_at,
            duration_seconds,
            error_message
        FROM pipeline_run_logs
        ORDER BY started_at DESC;
    """)).mappings().all()

    return [dict(row) for row in runs]
