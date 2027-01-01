import os
from pathlib import Path
from dotenv import load_dotenv

import pandas as pd
from sqlalchemy import text

from app.database.database import SessionLocal
from app.models.user_model import User
from app.auth.auth_utils import hash_password


BASE_DIR = Path(__file__).resolve().parents[1]

DIM_CUSTOMER_PATH = BASE_DIR / "data" / "dim_customer_clean.csv"
CUSTOMER_FEATURES_PATH = BASE_DIR / "data" / "customer_features_clean.csv"

load_dotenv(BASE_DIR / ".env")
DEFAULT_CLIENT_PASSWORD = os.environ["DEFAULT_CLIENT_PASSWORD"]
DEFAULT_EMAIL_DOMAIN = "smartcommerce.com"


def clean_customer_id(value):
    if pd.isna(value):
        return None

    value_str = str(value).strip()

    if value_str.endswith(".0"):
        value_str = value_str[:-2]

    return value_str


def read_csv_file(path: Path):
    if not path.exists():
        raise FileNotFoundError(f"File not found: {path}")

    return pd.read_csv(
        path,
        encoding="utf-8",
        engine="python",
        on_bad_lines="skip"
    )


def reset_client_related_data(db):
    print("Resetting client related e-commerce data...")

    db.execute(text("DELETE FROM payments"))
    db.execute(text("DELETE FROM order_items"))
    db.execute(text("DELETE FROM orders"))
    db.execute(text("DELETE FROM cart_items"))
    db.execute(text("DELETE FROM carts"))

    db.commit()

    print("Old carts, orders and payments deleted successfully.")


def delete_existing_clients(db):
    print("Deleting existing client users...")

    deleted_clients = db.query(User).filter(
        User.role == "client"
    ).delete(synchronize_session=False)

    db.commit()

    print(f"Deleted existing clients: {deleted_clients}")


def load_customers():
    print(f"Reading file: {DIM_CUSTOMER_PATH}")
    dim_customer_df = read_csv_file(DIM_CUSTOMER_PATH)

    print(f"Reading file: {CUSTOMER_FEATURES_PATH}")
    features_df = read_csv_file(CUSTOMER_FEATURES_PATH)

    if "CustomerID" not in dim_customer_df.columns:
        raise ValueError("Missing column CustomerID in dim_customer_clean.csv")

    if "CustomerID" not in features_df.columns:
        raise ValueError("Missing column CustomerID in customer_features_clean.csv")

    dim_customer_df["CustomerID"] = dim_customer_df["CustomerID"].apply(clean_customer_id)
    features_df["CustomerID"] = features_df["CustomerID"].apply(clean_customer_id)

    dim_customer_df = dim_customer_df.dropna(subset=["CustomerID"])
    features_df = features_df.dropna(subset=["CustomerID"])

    dim_customer_df = dim_customer_df[dim_customer_df["CustomerID"] != ""]
    features_df = features_df[features_df["CustomerID"] != ""]

    customers_df = dim_customer_df.merge(
        features_df,
        on="CustomerID",
        how="outer"
    )

    customers_df = customers_df.drop_duplicates(subset=["CustomerID"])

    print(f"Customers found after cleaning: {len(customers_df)}")

    db = SessionLocal()

    try:
        reset_client_related_data(db)
        delete_existing_clients(db)

        print("Hashing default password once...")
        password_hash = hash_password(DEFAULT_CLIENT_PASSWORD)

        users_to_insert = []

        for _, row in customers_df.iterrows():
            customer_id = clean_customer_id(row["CustomerID"])

            if not customer_id:
                continue

            users_to_insert.append({
                "username": f"customer_{customer_id}",
                "email": f"customer_{customer_id}@{DEFAULT_EMAIL_DOMAIN}",
                "password_hash": password_hash,
                "role": "client",
                "customer_id": customer_id
            })

        print(f"Inserting customers in bulk: {len(users_to_insert)}")

        db.bulk_insert_mappings(User, users_to_insert)
        db.commit()

        print("Customer import finished successfully.")
        print(f"Inserted customers: {len(users_to_insert)}")
        print("Client password configured securely.")
        print(f"Example email: customer_12347@{DEFAULT_EMAIL_DOMAIN}")

    except Exception as e:
        db.rollback()
        print("Customer import failed.")
        print(str(e))

    finally:
        db.close()


if __name__ == "__main__":
    load_customers()