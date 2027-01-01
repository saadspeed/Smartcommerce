from datetime import datetime
from sqlalchemy import text

from app.database.database import SessionLocal


JOB_NAME = "smartcommerce_analytics_batch_job"


def create_analytics_tables(db):
    db.execute(text("""
        CREATE TABLE IF NOT EXISTS analytics_event_topic_summary (
            id SERIAL PRIMARY KEY,
            kafka_topic VARCHAR(100) NOT NULL,
            events_count INTEGER NOT NULL DEFAULT 0,
            percentage FLOAT NOT NULL DEFAULT 0,
            first_consumed_at TIMESTAMP WITH TIME ZONE,
            last_consumed_at TIMESTAMP WITH TIME ZONE,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS analytics_event_type_summary (
            id SERIAL PRIMARY KEY,
            event_type VARCHAR(100) NOT NULL,
            event_topic VARCHAR(100),
            events_count INTEGER NOT NULL DEFAULT 0,
            first_consumed_at TIMESTAMP WITH TIME ZONE,
            last_consumed_at TIMESTAMP WITH TIME ZONE,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS analytics_customer_activity_summary (
            id SERIAL PRIMARY KEY,
            customer_id VARCHAR(100) NOT NULL,
            user_id INTEGER,
            total_events INTEGER NOT NULL DEFAULT 0,
            cart_events INTEGER NOT NULL DEFAULT 0,
            order_events INTEGER NOT NULL DEFAULT 0,
            payment_events INTEGER NOT NULL DEFAULT 0,
            fraud_events INTEGER NOT NULL DEFAULT 0,
            agent_events INTEGER NOT NULL DEFAULT 0,
            product_events INTEGER NOT NULL DEFAULT 0,
            user_events INTEGER NOT NULL DEFAULT 0,
            first_activity_at TIMESTAMP WITH TIME ZONE,
            last_activity_at TIMESTAMP WITH TIME ZONE,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS analytics_latest_offsets (
            id SERIAL PRIMARY KEY,
            kafka_topic VARCHAR(100) NOT NULL,
            kafka_partition INTEGER NOT NULL,
            latest_offset INTEGER NOT NULL,
            latest_event_type VARCHAR(100),
            latest_event_id INTEGER,
            latest_consumed_at TIMESTAMP WITH TIME ZONE,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    """))

    db.execute(text("""
        CREATE TABLE IF NOT EXISTS pipeline_run_logs (
            id SERIAL PRIMARY KEY,
            job_name VARCHAR(150) NOT NULL,
            status VARCHAR(50) NOT NULL,
            source_table VARCHAR(150),
            target_tables JSON,
            total_source_events INTEGER DEFAULT 0,
            started_at TIMESTAMP WITH TIME ZONE,
            finished_at TIMESTAMP WITH TIME ZONE,
            duration_seconds FLOAT,
            error_message TEXT
        );
    """))

    db.commit()


def refresh_event_topic_summary(db):
    db.execute(text("TRUNCATE TABLE analytics_event_topic_summary RESTART IDENTITY;"))

    db.execute(text("""
        INSERT INTO analytics_event_topic_summary (
            kafka_topic,
            events_count,
            percentage,
            first_consumed_at,
            last_consumed_at,
            updated_at
        )
        SELECT
            kafka_topic,
            COUNT(*) AS events_count,
            ROUND(
                (COUNT(*) * 100.0 / NULLIF((SELECT COUNT(*) FROM kafka_consumed_events), 0))::numeric,
                2
            )::float AS percentage,
            MIN(consumed_at) AS first_consumed_at,
            MAX(consumed_at) AS last_consumed_at,
            NOW() AS updated_at
        FROM kafka_consumed_events
        GROUP BY kafka_topic
        ORDER BY events_count DESC;
    """))


def refresh_event_type_summary(db):
    db.execute(text("TRUNCATE TABLE analytics_event_type_summary RESTART IDENTITY;"))

    db.execute(text("""
        INSERT INTO analytics_event_type_summary (
            event_type,
            event_topic,
            events_count,
            first_consumed_at,
            last_consumed_at,
            updated_at
        )
        SELECT
            event_type,
            event_topic,
            COUNT(*) AS events_count,
            MIN(consumed_at) AS first_consumed_at,
            MAX(consumed_at) AS last_consumed_at,
            NOW() AS updated_at
        FROM kafka_consumed_events
        GROUP BY event_type, event_topic
        ORDER BY events_count DESC;
    """))


def refresh_customer_activity_summary(db):
    db.execute(text("TRUNCATE TABLE analytics_customer_activity_summary RESTART IDENTITY;"))

    db.execute(text("""
        INSERT INTO analytics_customer_activity_summary (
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
        )
        SELECT
            customer_id,
            MAX(user_id) AS user_id,
            COUNT(*) AS total_events,
            SUM(CASE WHEN kafka_topic = 'cart_events' THEN 1 ELSE 0 END) AS cart_events,
            SUM(CASE WHEN kafka_topic = 'order_events' THEN 1 ELSE 0 END) AS order_events,
            SUM(CASE WHEN kafka_topic = 'payment_events' THEN 1 ELSE 0 END) AS payment_events,
            SUM(CASE WHEN kafka_topic = 'fraud_events' THEN 1 ELSE 0 END) AS fraud_events,
            SUM(CASE WHEN kafka_topic = 'agent_events' THEN 1 ELSE 0 END) AS agent_events,
            SUM(CASE WHEN kafka_topic = 'product_events' THEN 1 ELSE 0 END) AS product_events,
            SUM(CASE WHEN kafka_topic = 'user_events' THEN 1 ELSE 0 END) AS user_events,
            MIN(consumed_at) AS first_activity_at,
            MAX(consumed_at) AS last_activity_at,
            NOW() AS updated_at
        FROM kafka_consumed_events
        WHERE customer_id IS NOT NULL
        GROUP BY customer_id
        ORDER BY total_events DESC;
    """))


def refresh_latest_offsets(db):
    db.execute(text("TRUNCATE TABLE analytics_latest_offsets RESTART IDENTITY;"))

    db.execute(text("""
        INSERT INTO analytics_latest_offsets (
            kafka_topic,
            kafka_partition,
            latest_offset,
            latest_event_type,
            latest_event_id,
            latest_consumed_at,
            updated_at
        )
        SELECT DISTINCT ON (kafka_topic, kafka_partition)
            kafka_topic,
            kafka_partition,
            kafka_offset AS latest_offset,
            event_type AS latest_event_type,
            event_id AS latest_event_id,
            consumed_at AS latest_consumed_at,
            NOW() AS updated_at
        FROM kafka_consumed_events
        ORDER BY kafka_topic, kafka_partition, kafka_offset DESC;
    """))


def insert_pipeline_log(
    db,
    status,
    total_source_events,
    started_at,
    finished_at,
    error_message=None
):
    duration_seconds = None

    if started_at and finished_at:
        duration_seconds = (finished_at - started_at).total_seconds()

    db.execute(
        text("""
            INSERT INTO pipeline_run_logs (
                job_name,
                status,
                source_table,
                target_tables,
                total_source_events,
                started_at,
                finished_at,
                duration_seconds,
                error_message
            )
            VALUES (
                :job_name,
                :status,
                :source_table,
                CAST(:target_tables AS JSON),
                :total_source_events,
                :started_at,
                :finished_at,
                :duration_seconds,
                :error_message
            );
        """),
        {
            "job_name": JOB_NAME,
            "status": status,
            "source_table": "kafka_consumed_events",
            "target_tables": """
                [
                    "analytics_event_topic_summary",
                    "analytics_event_type_summary",
                    "analytics_customer_activity_summary",
                    "analytics_latest_offsets"
                ]
            """,
            "total_source_events": total_source_events,
            "started_at": started_at,
            "finished_at": finished_at,
            "duration_seconds": duration_seconds,
            "error_message": error_message
        }
    )

    db.commit()


def run_analytics_batch_job():
    started_at = datetime.now()
    db = SessionLocal()

    try:
        print("=" * 100)
        print("[SMARTCOMMERCE ANALYTICS BATCH JOB]")
        print(f"Job Name   : {JOB_NAME}")
        print(f"Started At : {started_at.isoformat(timespec='seconds')}")
        print("=" * 100)

        create_analytics_tables(db)

        total_source_events = db.execute(
            text("SELECT COUNT(*) FROM kafka_consumed_events;")
        ).scalar() or 0

        refresh_event_topic_summary(db)
        refresh_event_type_summary(db)
        refresh_customer_activity_summary(db)
        refresh_latest_offsets(db)

        db.commit()

        finished_at = datetime.now()

        insert_pipeline_log(
            db=db,
            status="success",
            total_source_events=total_source_events,
            started_at=started_at,
            finished_at=finished_at,
            error_message=None
        )

        print("[SUCCESS] Analytics batch job completed.")
        print(f"Total source events : {total_source_events}")
        print(f"Finished At         : {finished_at.isoformat(timespec='seconds')}")
        print(f"Duration seconds    : {(finished_at - started_at).total_seconds()}")
        print("=" * 100)

    except Exception as e:
        db.rollback()

        finished_at = datetime.now()

        try:
            insert_pipeline_log(
                db=db,
                status="failed",
                total_source_events=0,
                started_at=started_at,
                finished_at=finished_at,
                error_message=str(e)
            )
        except Exception:
            pass

        print("=" * 100)
        print("[FAILED] Analytics batch job failed.")
        print(str(e))
        print("=" * 100)

        raise

    finally:
        db.close()


if __name__ == "__main__":
    run_analytics_batch_job()