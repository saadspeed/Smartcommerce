import React, { useState } from "react";
import { ShoppingCart, Star, Heart, Sparkles, Package } from "lucide-react";
import { getProductImageUrl } from "../../utils/productUtils";

export default function ProductCard({ 
  product, 
  onAction, 
  actionText = "Ajouter", 
  onViewDetails,
  isAiRecommended = false
}) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Price formatting
  const hasPrice = (product.unit_price !== undefined && product.unit_price !== null) || 
                   (product.price !== undefined && product.price !== null);
  
  const price = hasPrice 
    ? (product.unit_price !== undefined && product.unit_price !== null ? Number(product.unit_price) : Number(product.price)) 
    : null;

  // Reviews and ratings fallbacks
  const numericId = typeof product.id === "number" 
    ? product.id 
    : (typeof product.id === "string" ? parseInt(product.id.replace(/\D/g, ""), 10) || 1 : 1);
  
  const reviewsCountRaw = (numericId * 17) % 380 + 12;
  const reviewsCount = isNaN(reviewsCountRaw) ? 12 : reviewsCountRaw;
  
  const ratingStarsRaw = (numericId % 3 === 0) ? 5 : 4;
  const ratingStars = isNaN(ratingStarsRaw) ? 4 : ratingStarsRaw;
  
  const ratingValueRaw = (numericId % 3 === 0) ? "4.8" : "4.5";
  const ratingValue = isNaN(Number(ratingValueRaw)) ? "4.5" : ratingValueRaw;

  // Use values from product if present
  const finalReviewsCount = product.review_count !== undefined && product.review_count !== null
    ? (product.review_count || 0)
    : reviewsCount;

  const finalRatingStars = product.rating !== undefined && product.rating !== null
    ? Math.round(product.rating)
    : ratingStars;

  const finalRatingValue = product.rating !== undefined && product.rating !== null
    ? Number(product.rating).toFixed(1)
    : ratingValue;

  // Determinisitic badges for realistic catalogue look
  const isAiPick = numericId % 3 === 0 || isAiRecommended;
  const isPromo = price !== null && price > 0 && (numericId % 5 === 0) && !isAiPick && !product.isSemanticResult;
  const promoPercent = (numericId % 2 === 0) ? 10 : 20;
  const oldPrice = price !== null ? price * (1 + promoPercent / 100) : 0;

  // AI scores
  const alsScore = product.als_score !== undefined ? Number(product.als_score) : null;
  const similarityScore = product.similarity_score !== undefined ? Number(product.similarity_score) : null;
  const hybridScore = product.hybrid_score !== undefined ? Number(product.hybrid_score) : null;

  const showFallback = imgError;
  const hasProductId = product.product_id !== undefined && product.product_id !== null;

  return (
    <div className="product-card animate-fade-in">
      <div className="product-image-container">
        {/* Badges */}
        {product.isSemanticResult ? (
          <>
            <span className="semantic-match-badge" style={{ position: "absolute", top: "12px", left: "12px", zIndex: 2 }}>
              <Sparkles size={10} style={{ display: "inline", marginRight: "3px" }} /> Semantic Match
            </span>
            {product.rank !== undefined && product.rank !== null && (
              <span className="rank-badge" style={{ position: "absolute", top: "12px", right: "12px", zIndex: 2 }}>
                Rang #{product.rank}
              </span>
            )}
          </>
        ) : (
          <>
            {isAiPick && (
              <span className="product-badge ai-pick">
                <Sparkles size={10} style={{ display: "inline", marginRight: "3px" }} /> AI Pick
              </span>
            )}
            {isPromo && (
              <span className="product-badge promo">
                Promo
              </span>
            )}
            {isPromo && (
              <span className="product-badge red-pill">
                -{promoPercent}%
              </span>
            )}
          </>
        )}

        {/* Favorite Icon button */}
        <button 
          type="button"
          className="product-favorite-btn"
          onClick={(e) => {
            e.stopPropagation();
            setIsFavorite(!isFavorite);
          }}
          title="Ajouter aux favoris"
          style={{ zIndex: 3 }}
        >
          <Heart size={16} fill={isFavorite ? "var(--color-danger-red)" : "none"} color={isFavorite ? "var(--color-danger-red)" : "currentColor"} />
        </button>

        {showFallback ? (
          <div className="product-image-fallback">
            <span className="product-image-fallback-badge">SmartCommerce AI</span>
            <Package size={48} className="product-image-fallback-icon" />
            <span className="product-image-fallback-text">Image non disponible</span>
          </div>
        ) : (
          <img
            src={getProductImageUrl(product)}
            alt={product.description || "Article"}
            className="product-image"
            style={{ objectFit: "contain", height: "180px", background: "#f8fafc", padding: "12px" }}
            onError={(e) => {
              if (!e.target.dataset.triedFallback) {
                e.target.dataset.triedFallback = "true";
                e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80";
              } else {
                setImgError(true);
              }
            }}
          />
        )}
      </div>
      
      <div className="product-details">
        <h3 className="product-title" title={product.description}>
          {product.description}
        </h3>
        
        <div className="product-meta">
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontSize: "11px", color: "var(--color-text-gray)" }}>{product.category || "Électronique"}</span>
            {product.country && (
              <span style={{ fontSize: "11px", color: "var(--color-text-gray)" }}>• {product.country}</span>
            )}
          </span>
          <span className="product-stock-lbl">
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "var(--color-success-green)", display: "inline-block" }}></span> En stock
          </span>
        </div>

        {/* AI metrics details if available */}
        {similarityScore !== null && (
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "12px" }}>
            <span className="similarity-score-badge">
              Match: {(similarityScore * (similarityScore <= 1 ? 100 : 1)).toFixed(1)}%
            </span>
          </div>
        )}

        {(alsScore !== null || hybridScore !== null) && (
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "12px" }}>
            {alsScore !== null && (
              <span className="risk-badge low" style={{ textTransform: "none", fontSize: "10px", padding: "2px 6px", backgroundColor: "#f5f3ff", color: "var(--color-ai-purple)", border: "1px solid #ddd6fe" }}>
                ALS: {alsScore.toFixed(2)}
              </span>
            )}
            {hybridScore !== null && (
              <span className="risk-badge low" style={{ textTransform: "none", fontSize: "10px", padding: "2px 6px", backgroundColor: "#ecfdf5", color: "var(--color-success-green)", border: "1px solid #a7f3d0" }}>
                Hybrid: {hybridScore.toFixed(2)}
              </span>
            )}
          </div>
        )}

        <div style={{ fontSize: "11px", color: "var(--color-text-gray)", marginBottom: "8px" }}>
          Code: {product.stock_code}
        </div>

        {/* Star Rating & review counts */}
        <div className="product-rating" style={{ marginBottom: "12px" }}>
          <span className="stars">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={13} 
                fill={i < finalRatingStars ? "var(--color-warning-orange)" : "none"}
                color="var(--color-warning-orange)"
              />
            ))}
          </span>
          <span className="count">
            {finalRatingValue} ({finalReviewsCount} avis)
          </span>
        </div>
        
        <div className="product-footer">
          <div className="product-price-block">
            {price !== null ? (
              <span className="product-price">
                {price.toFixed(2)} €
              </span>
            ) : (
              <span className="product-price" style={{ fontSize: "13px", color: "var(--color-text-gray)" }}>
                Prix non disponible
              </span>
            )}
            {isPromo && price !== null && price > 0 && (
              <span className="product-price-old">
                {oldPrice.toFixed(2)} €
              </span>
            )}
          </div>
          <div className="product-buttons-wrap">
            {onViewDetails && (
              <button 
                type="button"
                className="product-btn-detail"
                onClick={() => onViewDetails(product)}
                title="Voir le détail"
              >
                Voir détail
              </button>
            )}
            {onAction && (
              <button 
                type="button"
                className="product-btn-add"
                onClick={() => onAction(product)}
                title={actionText}
              >
                <ShoppingCart size={13} /> {actionText}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
