from __future__ import annotations

import os
from datetime import datetime, timedelta

import requests

from airflow import DAG
from airflow.operators.python import PythonOperator


FASTAPI_ANALYTICS_URL = "http://host.docker.internal:8000/internal/pipeline/run-analytics"
FASTAPI_ML_CSV_URL = "http://host.docker.internal:8000/admin/ml-data/internal/generate-csv"

INTERNAL_API_KEY = os.environ["INTERNAL_API_KEY"]


default_args = {
    "owner": "smartcommerce",
    "depends_on_past": False,
    "retries": 2,
    "retry_delay": timedelta(minutes=1),
}


def call_smartcommerce_analytics_pipeline():
    response = requests.post(
        FASTAPI_ANALYTICS_URL,
        headers={
            "X-Internal-API-Key": INTERNAL_API_KEY
        },
        timeout=120
    )

    response.raise_for_status()

    result = response.json()

    print("=" * 100)
    print("[SMARTCOMMERCE AIRFLOW DAG]")
    print("Analytics pipeline triggered successfully.")
    print(result)
    print("=" * 100)

    return result


def call_smartcommerce_ml_csv_export():
    response = requests.post(
        FASTAPI_ML_CSV_URL,
        headers={
            "X-Internal-API-Key": INTERNAL_API_KEY
        },
        timeout=180
    )

    response.raise_for_status()

    result = response.json()

    print("=" * 100)
    print("[SMARTCOMMERCE AIRFLOW DAG]")
    print("ML training CSV export triggered successfully.")
    print(result)
    print("=" * 100)

    return result


with DAG(
    dag_id="smartcommerce_analytics_pipeline",
    description="Orchestration automatique SmartCommerce : analytics batch puis génération CSV ML.",
    default_args=default_args,
    start_date=datetime(2026, 6, 21),
    schedule_interval="*/15 * * * *",
    catchup=False,
    tags=["smartcommerce", "kafka", "analytics", "ml", "pipeline"],
) as dag:

    run_analytics_batch_job = PythonOperator(
        task_id="run_analytics_batch_job",
        python_callable=call_smartcommerce_analytics_pipeline,
    )

    generate_ml_training_csvs = PythonOperator(
        task_id="generate_ml_training_csvs",
        python_callable=call_smartcommerce_ml_csv_export,
    )

    run_analytics_batch_job >> generate_ml_training_csvs
