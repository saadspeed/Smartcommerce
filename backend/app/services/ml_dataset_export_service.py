import os
import csv
from datetime import datetime, date
from decimal import Decimal
from typing import Dict, Any, List

from sqlalchemy.orm import Session
from sqlalchemy import text


EXPORT_DIR = os.path.join(
    os.getcwd(),
    "exports",
    "ml_training_data"
)


def ensure_export_dir() -> str:
    """
    Crée le dossier d'export des CSV ML s'il n'existe pas.
    """
    os.makedirs(EXPORT_DIR, exist_ok=True)
    return EXPORT_DIR


def serialize_value(value):
    """
    Convertit les valeurs non directement compatibles CSV/JSON.
    """
    if isinstance(value, (datetime, date)):
        return value.isoformat()

    if isinstance(value, Decimal):
        return float(value)

    return value


def write_csv(file_path: str, rows: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Écrit une liste de dictionnaires dans un fichier CSV.
    """
    os.makedirs(os.path.dirname(file_path), exist_ok=True)

    if not rows:
        with open(file_path, "w", newline="", encoding="utf-8") as f:
            f.write("")

        return {
            "file_path": file_path,
            "rows": 0,
            "status": "empty"
        }

    columns = list(rows[0].keys())

    with open(file_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=columns)
        writer.writeheader()

        for row in rows:
            clean_row = {}

            for key, value in row.items():
                clean_row[key] = serialize_value(value)

            writer.writerow(clean_row)

    return {
        "file_path": file_path,
        "rows": len(rows),
        "status": "generated"
    }


def fetch_rows(db: Session, sql: str) -> List[Dict[str, Any]]:
    """
    Exécute une requête SQL et retourne les lignes sous forme de dictionnaires.
    """
    result = db.execute(text(sql)).mappings().all()

    clean_rows = []

    for row in result:
        row_dict = dict(row)
        clean_row = {}

        for key, value in row_dict.items():
            clean_row[key] = serialize_value(value)

        clean_rows.append(clean_row)

    return clean_rows


def export_recommendation_training_data(db: Session) -> Dict[str, Any]:
    """
    Génère un CSV pour réentraîner le modèle de recommandation.

    Source :
    - orders
    - order_items
    - products

    Chaque ligne représente une interaction client-produit.
    """

    sql = """
        SELECT
            o.id AS order_id,
            o.user_id,
            o.customer_id,
            oi.product_id,
            p.stock_code,
            p.description,
            p.category,
            p.country,
            oi.quantity,
            oi.unit_price,
            oi.total_price,
            o.total_amount AS order_total_amount,
            o.status AS order_status,
            o.created_at AS interaction_datetime,
            'purchase' AS interaction_type
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        JOIN products p ON p.id = oi.product_id
        WHERE o.customer_id IS NOT NULL
        ORDER BY o.created_at DESC;
    """

    rows = fetch_rows(db, sql)

    file_path = os.path.join(
        EXPORT_DIR,
        "recommendation_training_interactions.csv"
    )

    return write_csv(file_path, rows)


def export_fraud_training_data(db: Session) -> Dict[str, Any]:
    """
    Génère un CSV pour le modèle de fraude.

    Source :
    - payments
    - orders

    fraud_label est une cible proxy :
    - 1 si paiement review ou blocked
    - 0 si paiement accepted
    """

    sql = """
        SELECT
            p.id AS payment_id,
            p.order_id,
            o.user_id,
            o.customer_id,
            p.amount,
            p.payment_method,
            p.status AS payment_status,
            p.fraud_score,
            p.risk_level,
            o.status AS order_status,
            o.total_amount AS order_total_amount,
            p.created_at AS payment_datetime,
            CASE
                WHEN p.status IN ('review', 'blocked') THEN 1
                ELSE 0
            END AS fraud_label
        FROM payments p
        JOIN orders o ON o.id = p.order_id
        ORDER BY p.created_at DESC;
    """

    rows = fetch_rows(db, sql)

    file_path = os.path.join(
        EXPORT_DIR,
        "fraud_training_payments.csv"
    )

    return write_csv(file_path, rows)


def export_churn_training_data(db: Session) -> Dict[str, Any]:
    """
    Génère un CSV de features client pour le churn.

    Source :
    - users
    - orders
    - order_items
    - payments
    - analytics_customer_activity_summary

    churn_proxy_label est une cible temporaire :
    - 1 si client sans commande, inactif depuis plus de 90 jours,
      ou avec une seule commande.
    - 0 sinon.
    """

    sql = """
        SELECT
            u.id AS user_id,
            u.customer_id,
            u.username,
            u.email,

            COUNT(DISTINCT o.id) AS total_orders,

            COUNT(
                DISTINCT CASE
                    WHEN o.status = 'paid' THEN o.id
                END
            ) AS paid_orders,

            COALESCE(
                SUM(
                    CASE
                        WHEN p.status = 'accepted' THEN p.amount
                        ELSE 0
                    END
                ),
                0
            ) AS total_spent,

            COALESCE(
                AVG(
                    CASE
                        WHEN p.status = 'accepted' THEN p.amount
                        ELSE NULL
                    END
                ),
                0
            ) AS avg_order_value,

            COALESCE(SUM(oi.quantity), 0) AS total_items,
            COUNT(DISTINCT oi.product_id) AS distinct_products,

            MAX(o.created_at) AS last_order_date,
            MIN(o.created_at) AS first_order_date,

            CASE
                WHEN MAX(o.created_at) IS NULL THEN NULL
                ELSE EXTRACT(DAY FROM (NOW() - MAX(o.created_at)))
            END AS days_since_last_order,

            COALESCE(a.total_events, 0) AS total_events,
            COALESCE(a.cart_events, 0) AS cart_events,
            COALESCE(a.order_events, 0) AS order_events,
            COALESCE(a.payment_events, 0) AS payment_events,
            COALESCE(a.fraud_events, 0) AS fraud_events,
            COALESCE(a.agent_events, 0) AS agent_events,
            COALESCE(a.product_events, 0) AS product_events,
            COALESCE(a.user_events, 0) AS user_events,

            CASE
                WHEN MAX(o.created_at) IS NULL THEN 1
                WHEN EXTRACT(DAY FROM (NOW() - MAX(o.created_at))) > 90 THEN 1
                WHEN COUNT(DISTINCT o.id) <= 1 THEN 1
                ELSE 0
            END AS churn_proxy_label

        FROM users u
        LEFT JOIN orders o
            ON o.user_id = u.id
        LEFT JOIN order_items oi
            ON oi.order_id = o.id
        LEFT JOIN payments p
            ON p.order_id = o.id
        LEFT JOIN analytics_customer_activity_summary a
            ON a.user_id = u.id

        WHERE u.role = 'client'

        GROUP BY
            u.id,
            u.customer_id,
            u.username,
            u.email,
            a.total_events,
            a.cart_events,
            a.order_events,
            a.payment_events,
            a.fraud_events,
            a.agent_events,
            a.product_events,
            a.user_events

        ORDER BY total_spent DESC;
    """

    rows = fetch_rows(db, sql)

    file_path = os.path.join(
        EXPORT_DIR,
        "churn_training_customer_features.csv"
    )

    return write_csv(file_path, rows)


def export_nlp_product_catalog(db: Session) -> Dict[str, Any]:
    """
    Génère un CSV pour réindexer le moteur NLP / FAISS.

    Source :
    - products
    """

    sql = """
        SELECT
            id AS product_id,
            stock_code,
            description,
            category,
            country,
            unit_price,
            image_url,
            is_active,
            created_at
        FROM products
        WHERE is_active = true
        ORDER BY id ASC;
    """

    rows = fetch_rows(db, sql)

    file_path = os.path.join(
        EXPORT_DIR,
        "nlp_product_catalog.csv"
    )

    return write_csv(file_path, rows)


def export_pipeline_events_training_data(db: Session) -> Dict[str, Any]:
    """
    Génère un CSV des événements Kafka consommés.

    Important :
    La colonne event_payload n'existe pas dans ta table kafka_consumed_events,
    donc elle est volontairement supprimée de cette requête.

    Source :
    - kafka_consumed_events
    """

    sql = """
        SELECT
            id,
            kafka_topic,
            kafka_partition,
            kafka_offset,
            kafka_key,
            event_id,
            event_type,
            event_topic,
            user_id,
            customer_id,
            product_id,
            order_id,
            payment_id,
            consumed_at
        FROM kafka_consumed_events
        ORDER BY consumed_at DESC;
    """

    rows = fetch_rows(db, sql)

    file_path = os.path.join(
        EXPORT_DIR,
        "pipeline_events_training.csv"
    )

    return write_csv(file_path, rows)


def generate_all_ml_training_csvs(db: Session) -> Dict[str, Any]:
    """
    Génère tous les CSV nécessaires pour préparer le futur réentraînement
    des modèles ML / IA de SmartCommerce.
    """

    ensure_export_dir()

    generated_at = datetime.now().isoformat()

    exports = {
        "recommendation": export_recommendation_training_data(db),
        "fraud": export_fraud_training_data(db),
        "churn": export_churn_training_data(db),
        "nlp": export_nlp_product_catalog(db),
        "pipeline_events": export_pipeline_events_training_data(db)
    }

    summary_path = os.path.join(
        EXPORT_DIR,
        "ml_training_export_summary.csv"
    )

    summary_rows = []

    for dataset_name, export_info in exports.items():
        summary_rows.append({
            "dataset": dataset_name,
            "file_path": export_info.get("file_path"),
            "rows": export_info.get("rows"),
            "status": export_info.get("status"),
            "generated_at": generated_at
        })

    summary_export = write_csv(summary_path, summary_rows)

    return {
        "message": "ML training CSV files generated successfully",
        "generated_at": generated_at,
        "export_dir": EXPORT_DIR,
        "exports": exports,
        "summary": summary_export
    }