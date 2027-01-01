import os
import sys
from pathlib import Path

# Add backend directory to path
BASE_DIR = Path(__file__).resolve().parents[2]
sys.path.append(str(BASE_DIR))

from app.database.database import SessionLocal
from app.models.product_model import Product

def get_coherent_image_url(category: str, description: str, stock_code: str) -> str:
    # Keep Lesieur table oil local mock
    if stock_code == "OIL001":
        return "/products/lesieur-oil.png"

    cat = (category or "").lower()
    desc = (description or "").lower()

    if "bag" in cat or any(w in desc for w in ["bag", "handbag", "shopper", "tote"]):
        return "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80"
    if "kitchen" in cat or any(w in desc for w in ["mug", "cup", "glass", "plate", "bowl", "spoon", "fork", "cutlery", "teapot", "dish", "bottle"]):
        return "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80"
    if "decoration" in cat or any(w in desc for w in ["christmas", "decoration", "ornament", "wreath", "star", "garland"]):
        return "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=300&q=80"
    if "toy" in cat or any(w in desc for w in ["toy", "game", "doll", "children", "child", "chalkboard"]):
        return "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=300&q=80"
    if "home" in cat or any(w in desc for w in ["candle", "lantern", "lamp", "light", "holder"]):
        return "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=300&q=80"
    if "stationery" in cat or any(w in desc for w in ["card", "paper", "notebook", "pencil", "pen", "tape", "envelope", "wrap"]):
        return "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=300&q=80"
    if "accessories" in cat or any(w in desc for w in ["necklace", "bracelet", "earring", "jewellery", "ring", "trinket"]):
        return "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=300&q=80"
    if "decor" in cat or any(w in desc for w in ["doormat", "mat", "frame", "cushion", "pillow", "clock", "sign", "mirror"]):
        return "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=300&q=80"

    # Default watch/general product
    return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"

def update_images():
    db = SessionLocal()
    try:
        print("Fetching products from database...")
        products = db.query(Product).all()
        print(f"Found {len(products)} products to update.")
        
        count = 0
        for product in products:
            new_url = get_coherent_image_url(product.category, product.description, product.stock_code)
            if product.image_url != new_url:
                product.image_url = new_url
                count += 1
                
        if count > 0:
            db.commit()
            print(f"Successfully updated image_url for {count} products in the database.")
        else:
            print("All product images are already up to date.")
            
    except Exception as e:
        db.rollback()
        print(f"Error during update: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    update_images()
