from pathlib import Path

import pandas as pd
from sqlalchemy import text

from app.database.database import SessionLocal
from app.models.product_model import Product


BASE_DIR = Path(__file__).resolve().parents[1]
CSV_PATH = BASE_DIR / "data" / "product_features_clean.csv"

DEFAULT_COUNTRY = "Unknown"
DEFAULT_IMAGE_URL = "https://via.placeholder.com/300x300.png?text=SmartCommerce+Product"


def clean_text(value):
    if pd.isna(value):
        return None
    return str(value).strip()


def generate_category(description: str | None) -> str:
    if not description:
        return "Other"

    desc = description.lower()

    if any(word in desc for word in ["bag", "handbag", "lunch bag", "jumbo bag", "shopping bag"]):
        return "Bags"

    if any(word in desc for word in ["mug", "cup", "glass", "bottle", "plate", "bowl", "kitchen", "spoon", "cutlery"]):
        return "Kitchen"

    if any(word in desc for word in ["heart", "christmas", "decoration", "decorative", "ornament", "garland"]):
        return "Decoration"

    if any(word in desc for word in ["toy", "game", "children", "child", "doll", "chalkboard"]):
        return "Toys"

    if any(word in desc for word in ["candle", "light", "lantern", "lamp"]):
        return "Home"

    if any(word in desc for word in ["card", "wrap", "paper", "notebook", "pencil", "pen", "tape"]):
        return "Stationery"

    if any(word in desc for word in ["necklace", "bracelet", "earring", "jewellery"]):
        return "Accessories"

    if any(word in desc for word in ["doormat", "door mat", "mat", "frame", "clock", "sign", "cushion"]):
        return "Home Decor"

    return "Other"


def reset_ecommerce_data(db):
    """
    Supprime les données e-commerce de test avant de réimporter les vrais produits.
    Ordre important à cause des clés étrangères.
    """

    print("Resetting test e-commerce data...")

    db.execute(text("DELETE FROM payments"))
    db.execute(text("DELETE FROM order_items"))
    db.execute(text("DELETE FROM orders"))
    db.execute(text("DELETE FROM cart_items"))
    db.execute(text("DELETE FROM carts"))
    db.execute(text("DELETE FROM products"))

    db.execute(text("ALTER SEQUENCE products_id_seq RESTART WITH 1"))
    db.execute(text("ALTER SEQUENCE carts_id_seq RESTART WITH 1"))
    db.execute(text("ALTER SEQUENCE cart_items_id_seq RESTART WITH 1"))
    db.execute(text("ALTER SEQUENCE orders_id_seq RESTART WITH 1"))
    db.execute(text("ALTER SEQUENCE order_items_id_seq RESTART WITH 1"))
    db.execute(text("ALTER SEQUENCE payments_id_seq RESTART WITH 1"))

    db.commit()

    print("Old test products, carts, orders and payments deleted successfully.")


def load_products(clear_existing: bool = True):
    if not CSV_PATH.exists():
        raise FileNotFoundError(f"CSV file not found: {CSV_PATH}")

    print(f"Reading file: {CSV_PATH}")

    df = pd.read_csv(
        CSV_PATH,
        encoding="utf-8",
        engine="python",
        on_bad_lines="skip"
    )

    required_columns = [
        "StockCode",
        "Description",
        "AvgPrice"
    ]

    for col in required_columns:
        if col not in df.columns:
            raise ValueError(f"Missing required column: {col}")

    df = df[[
        "StockCode",
        "Description",
        "AvgPrice"
    ]].copy()

    df = df.dropna(subset=["StockCode", "Description"])

    df["StockCode"] = df["StockCode"].astype(str).str.strip()
    df["Description"] = df["Description"].astype(str).str.strip()
    df["AvgPrice"] = pd.to_numeric(df["AvgPrice"], errors="coerce")

    df = df[df["StockCode"] != ""]
    df = df[df["Description"] != ""]
    df = df[df["AvgPrice"].notna()]
    df = df[df["AvgPrice"] > 0]

    df = df.drop_duplicates(subset=["StockCode"])

    print(f"Products found after cleaning: {len(df)}")

    db = SessionLocal()

    inserted = 0
    skipped = 0

    try:
        if clear_existing:
            reset_ecommerce_data(db)

        for _, row in df.iterrows():
            stock_code = clean_text(row["StockCode"])
            description = clean_text(row["Description"])
            avg_price = float(row["AvgPrice"])

            existing_product = db.query(Product).filter(
                Product.stock_code == stock_code
            ).first()

            if existing_product:
                skipped += 1
                continue

            product = Product(
                stock_code=stock_code,
                description=description,
                unit_price=avg_price,
                country=DEFAULT_COUNTRY,
                category=generate_category(description),
                image_url=DEFAULT_IMAGE_URL,
                is_active=True
            )

            db.add(product)
            inserted += 1

        db.commit()

        print("Import finished successfully.")
        print(f"Inserted products: {inserted}")
        print(f"Skipped existing products: {skipped}")

    except Exception as e:
        db.rollback()
        print("Import failed.")
        print(str(e))

    finally:
        db.close()


if __name__ == "__main__":
    load_products(clear_existing=True)