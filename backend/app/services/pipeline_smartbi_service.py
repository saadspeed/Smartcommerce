from datetime import datetime, date
from decimal import Decimal

from sqlalchemy.orm import Session
from sqlalchemy import text


PIPELINE_KEYWORDS = [
    "pipeline",
    "kafka",
    "airflow",
    "event",
    "events",
    "événement",
    "événements",
    "topic",
    "topics",
    "offset",
    "offsets",
    "consumer",
    "consumed",
    "streaming",
    "temps réel",
    "batch",
    "analytics",
    "orchestration"
]


def is_pipeline_smartbi_query(query: str) -> bool:
    if not query:
        return False

    query_lower = query.lower()

    return any(keyword in query_lower for keyword in PIPELINE_KEYWORDS)


def serialize_value(value):
    if isinstance(value, (datetime, date)):
        return value.isoformat()

    if isinstance(value, Decimal):
        return float(value)

    return value


def rows_to_dict(rows):
    clean_rows = []

    for row in rows:
        row_dict = dict(row)
        clean_row = {}

        for key, value in row_dict.items():
            clean_row[key] = serialize_value(value)

        clean_rows.append(clean_row)

    return clean_rows


def generate_pipeline_smartbi_dashboard(query: str, db: Session) -> dict:
    total_consumed_events = db.execute(text("""
        SELECT COALESCE(SUM(events_count), 0)
        FROM analytics_event_topic_summary;
    """)).scalar() or 0

    total_pipeline_runs = db.execute(text("""
        SELECT COUNT(*)
        FROM pipeline_run_logs;
    """)).scalar() or 0

    successful_pipeline_runs = db.execute(text("""
        SELECT COUNT(*)
        FROM pipeline_run_logs
        WHERE status = 'success';
    """)).scalar() or 0

    active_customers = db.execute(text("""
        SELECT COUNT(DISTINCT customer_id)
        FROM analytics_customer_activity_summary
        WHERE customer_id IS NOT NULL;
    """)).scalar() or 0

    kafka_topics = db.execute(text("""
        SELECT COUNT(DISTINCT kafka_topic)
        FROM analytics_event_topic_summary
        WHERE kafka_topic IS NOT NULL;
    """)).scalar() or 0

    last_successful_run = db.execute(text("""
        SELECT finished_at
        FROM pipeline_run_logs
        WHERE status = 'success'
        ORDER BY finished_at DESC
        LIMIT 1;
    """)).scalar()

    topic_summary = db.execute(text("""
        SELECT
            kafka_topic,
            events_count,
            percentage,
            first_consumed_at,
            last_consumed_at
        FROM analytics_event_topic_summary
        ORDER BY events_count DESC;
    """)).mappings().all()

    type_summary = db.execute(text("""
        SELECT
            event_type,
            event_topic,
            events_count,
            first_consumed_at,
            last_consumed_at
        FROM analytics_event_type_summary
        ORDER BY events_count DESC
        LIMIT 10;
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
            last_activity_at
        FROM analytics_customer_activity_summary
        ORDER BY total_events DESC
        LIMIT 10;
    """)).mappings().all()

    latest_offsets = db.execute(text("""
        SELECT
            kafka_topic,
            kafka_partition,
            latest_offset,
            latest_event_type,
            latest_event_id,
            latest_consumed_at
        FROM analytics_latest_offsets
        ORDER BY kafka_topic ASC;
    """)).mappings().all()

    pipeline_runs = db.execute(text("""
        SELECT
            id,
            job_name,
            status,
            total_source_events,
            started_at,
            finished_at,
            duration_seconds
        FROM pipeline_run_logs
        ORDER BY started_at DESC
        LIMIT 10;
    """)).mappings().all()

    topic_summary_data = rows_to_dict(topic_summary)
    type_summary_data = rows_to_dict(type_summary)
    customer_activity_data = rows_to_dict(customer_activity)
    latest_offsets_data = rows_to_dict(latest_offsets)
    pipeline_runs_data = rows_to_dict(pipeline_runs)

    dashboard_config = {
        "title": "SmartCommerce Pipeline Analytics Overview",
        "description": (
            "Vue analytique générée automatiquement depuis Kafka, "
            "Consumer Python, PostgreSQL, Airflow et Batch Analytics."
        ),
        "kpis": [
            {
                "kpi_id": "total_consumed_events",
                "name": "Total Consumed Events",
                "value": int(total_consumed_events),
                "description": "Nombre total d'événements consommés depuis Kafka."
            },
            {
                "kpi_id": "pipeline_runs",
                "name": "Pipeline Runs",
                "value": int(total_pipeline_runs),
                "description": "Nombre total d'exécutions du pipeline analytics."
            },
            {
                "kpi_id": "active_customers",
                "name": "Active Customers",
                "value": int(active_customers),
                "description": "Nombre de clients actifs détectés dans les événements Kafka."
            },
            {
                "kpi_id": "kafka_topics",
                "name": "Kafka Topics",
                "value": int(kafka_topics),
                "description": "Nombre de topics Kafka analysés."
            },
            {
                "kpi_id": "successful_pipeline_runs",
                "name": "Successful Runs",
                "value": int(successful_pipeline_runs),
                "description": "Nombre d'exécutions réussies du pipeline."
            }
        ],
        "charts": [
            {
                "chart_id": "events_by_kafka_topic",
                "title": "Events by Kafka Topic",
                "type": "bar",
                "x_axis": "events_count",
                "y_axis": "kafka_topic",
                "data": topic_summary_data
            },
            {
                "chart_id": "events_by_type",
                "title": "Events by Type",
                "type": "column",
                "x_axis": "event_type",
                "y_axis": "events_count",
                "data": type_summary_data
            },
            {
                "chart_id": "top_active_customers",
                "title": "Top Active Customers",
                "type": "bar",
                "x_axis": "total_events",
                "y_axis": "customer_id",
                "data": customer_activity_data
            },
            {
                "chart_id": "latest_offsets",
                "title": "Latest Kafka Offsets",
                "type": "table",
                "columns": [
                    "kafka_topic",
                    "kafka_partition",
                    "latest_offset",
                    "latest_event_type",
                    "latest_consumed_at"
                ],
                "data": latest_offsets_data
            },
            {
                "chart_id": "pipeline_runs_history",
                "title": "Pipeline Runs History",
                "type": "table",
                "columns": [
                    "id",
                    "status",
                    "total_source_events",
                    "started_at",
                    "finished_at",
                    "duration_seconds"
                ],
                "data": pipeline_runs_data
            }
        ],
        "metadata": {
            "last_successful_run": serialize_value(last_successful_run),
            "source_tables": [
                "analytics_event_topic_summary",
                "analytics_event_type_summary",
                "analytics_customer_activity_summary",
                "analytics_latest_offsets",
                "pipeline_run_logs"
            ],
            "pipeline_flow": [
                "React",
                "FastAPI",
                "PostgreSQL platform_events",
                "Kafka Producer",
                "Kafka Topics",
                "Kafka Consumer Python",
                "kafka_consumed_events",
                "Airflow",
                "Analytics Batch Job",
                "Power BI / SmartBI"
            ]
        }
    }

    return {
        "status": "success",
        "agent": "SmartBI Agent",
        "intent": "pipeline_analytics_dashboard",
        "message": "Dashboard SmartBI généré à partir des tables analytics Kafka / Airflow.",
        "data": {
            "domain": "pipeline",
            "query": query,
            "dashboard_config": dashboard_config
        },
        "raw_response": "Pipeline SmartBI dashboard generated successfully from PostgreSQL analytics tables."
    }


def generate_pipeline_smartbi_error_response(query: str, error_message: str) -> dict:
    return {
        "status": "error",
        "agent": "SmartBI Agent",
        "intent": "pipeline_analytics_dashboard",
        "message": "Erreur lors de la génération du dashboard pipeline SmartBI.",
        "data": {
            "domain": "pipeline",
            "query": query,
            "error": error_message
        },
        "raw_response": error_message
    }