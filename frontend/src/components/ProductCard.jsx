import React from "react";
import { ShoppingCart, Star, MapPin, Image as ImageIcon } from "lucide-react";
import { getProductImageUrl } from "../utils/productUtils";

const ProductCard = ({ product, onAction, actionText = "Ajouter au panier" }) => {
  const price = typeof product.unit_price === "number" 
    ? product.unit_price 
    : (typeof product.price === "number" ? product.price : 0);

  return (
    <div className="product-premium-card">
      <div className="product-premium-image-wrapper">
        <span className="product-premium-badge">{product.category || "Général"}</span>
        
        <img
          src={getProductImageUrl(product)}
          alt={product.description}
          className="product-premium-image"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80";
          }}
        />
      </div>
      
      <div className="product-premium-content">
        <h3 className="product-premium-title" title={product.description}>
          {product.description}
        </h3>
        
        <div className="product-premium-meta">
          {product.country && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748b' }}>
              <MapPin size={14} /> {product.country}
            </span>
          )}
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>#{product.stock_code}</span>
        </div>
        
        {/* AI Scores if present */}
        {(product.als_score !== undefined || product.similarity_score !== undefined) && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {product.als_score !== undefined && (
              <div className="product-premium-score">
                <Star size={12} /> Score IA: {Number(product.als_score).toFixed(2)}
              </div>
            )}
            {product.similarity_score !== undefined && (
              <div className="product-premium-score">
                <Star size={12} /> Sim: {Number(product.similarity_score).toFixed(2)}
              </div>
            )}
          </div>
        )}

        <div className="product-premium-footer">
          <span className="product-premium-price">{Number(price).toFixed(2)} €</span>
          {onAction && (
            <button 
              className="product-premium-btn" 
              onClick={() => onAction(product.id || product.stock_code)}
              title={actionText}
            >
              <ShoppingCart />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
