import React, { useEffect, useState } from "react";
import { ShoppingCart, Package, Sparkles, X } from "lucide-react";
import { getProductImageUrl } from "../../utils/productUtils";

export default function ProductDetailsModal({ product, onClose, onAddToCart }) {
  const [imgError, setImgError] = useState(false);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    // Save current overflow
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";

    return () => {
      // Restore original overflow on unmount
      document.body.style.overflow = originalStyle;
    };
  }, []);

  if (!product) return null;

  // Formatting price and checks
  const price = product.unit_price !== undefined ? product.unit_price : product.price;
  const hasPrice = price !== undefined && price !== null;
  const isSemantic = product.isSemanticResult;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="product-modal-overlay" onClick={handleBackdropClick}>
      <div className="product-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="product-modal-close" onClick={onClose} title="Fermer">
          <X size={20} />
        </button>

        <div className="product-modal-scroll">
          {/* Image Section */}
          <div className="product-modal-image-container">
            {imgError ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%" }}>
                <span style={{ fontSize: "11px", fontWeight: "700", background: "linear-gradient(135deg, #a78bfa, #8b5cf6)", color: "white", padding: "4px 10px", borderRadius: "9999px", marginBottom: "12px" }}>SmartCommerce AI</span>
                <Package size={64} style={{ color: "#94a3b8", marginBottom: "12px" }} />
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}>Image non disponible</span>
              </div>
            ) : (
              <img
                src={getProductImageUrl(product)}
                alt={product.description || "Produit"}
                className="product-modal-image"
                onError={() => setImgError(true)}
              />
            )}
          </div>

          {/* Info Section */}
          <div className="product-modal-info">
            <div className="product-modal-badges">
              <span className="product-modal-badge badge-category">
                {product.category || "Général"}
              </span>
              {isSemantic && product.similarity_score !== null && (
                <span className="product-modal-badge badge-match">
                  <Sparkles size={12} />
                  Match {(product.similarity_score * (product.similarity_score <= 1 ? 100 : 1)).toFixed(1)}%
                </span>
              )}
            </div>

            <h2 className="product-modal-title">
              {product.description || product.name || "Produit sans nom"}
            </h2>

            <div className="product-modal-meta">
              <span>SKU / Code: <strong>{product.stock_code || "N/A"}</strong></span>
              {product.country && <span>Origine: <strong>{product.country}</strong></span>}
            </div>

            <div className="product-modal-price-block">
              <div className="product-modal-price">
                {hasPrice && price > 0 ? (
                  `${Number(price).toFixed(2)} €`
                ) : (
                  <span style={{ fontSize: "24px", color: "#64748b" }}>Prix N/A</span>
                )}
              </div>
              <div className="product-modal-stock">
                <span className="product-modal-stock-dot"></span> En stock, prêt à être expédié
              </div>
            </div>

            <div className="product-modal-description-box">
              <h4 className="product-modal-description-title">À propos de ce produit</h4>
              <p className="product-modal-description">
                Cet article haut de gamme est sélectionné avec soin pour vous offrir la meilleure expérience. 
                Profitez de la qualité exceptionnelle et du design soigné.
                {isSemantic && " Trouvé spécialement pour vous via notre recherche sémantique IA."}
              </p>
            </div>

            <div className="product-modal-actions">
              {product.product_id || product.id ? (
                <button
                  type="button"
                  className="product-modal-btn-add"
                  onClick={() => {
                    onAddToCart(product.product_id || product.id);
                    onClose();
                  }}
                >
                  <ShoppingCart size={20} /> Ajouter au panier
                </button>
              ) : (
                <button
                  type="button"
                  className="product-modal-btn-add"
                  disabled
                >
                  <ShoppingCart size={20} /> Indisponible au panier
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
