import React, { useEffect, useState } from "react";
import api from "../../api/api";
import Loader from "../../components/client/Loader";
import EmptyState from "../../components/client/EmptyState";
import { 
  ShoppingCart, Trash2, ArrowRight, ShieldCheck, 
  Minus, Plus, CheckCircle, AlertCircle, ShoppingBag, Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getProductImageUrl } from "../../utils/productUtils";

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [productsLookup, setProductsLookup] = useState({});
  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState("info");
  const [loading, setLoading] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  
  // Promo code states
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);

  const loadCart = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await api.get("/cart/");
      const payload = response.data;
      const parsedCart = (payload && typeof payload === "object") ? (payload.items ? payload : (payload.data ? payload.data : payload)) : { items: [], total_amount: 0 };
      setCart(parsedCart);
    } catch (error) {
      console.error("Erreur chargement panier:", error);
      setMessage("Impossible de charger votre panier.");
      setAlertType("error");
    } finally {
      setLoading(false);
    }
  };

  const loadAllProductsForLookup = async () => {
    try {
      const response = await api.get("/products/?skip=0&limit=100");
      const list = response.data || [];
      const mapping = {};
      list.forEach(item => {
        mapping[item.id] = item;
      });
      setProductsLookup(mapping);
    } catch (e) {
      console.error("Erreur lookup produits:", e);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const response = await api.put(`/cart/items/${itemId}`, {
        quantity: Number(newQuantity),
      });

      const payload = response.data;
      const parsedCart = (payload && typeof payload === "object") ? (payload.items ? payload : (payload.data ? payload.data : payload)) : { items: [], total_amount: 0 };
      setCart(parsedCart);
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Erreur mise à jour quantité:", error);
      setMessage("Erreur lors de la modification de la quantité.");
      setAlertType("error");
    }
  };

  const deleteItem = async (itemId) => {
    try {
      const response = await api.delete(`/cart/items/${itemId}`);
      const payload = response.data;
      const parsedCart = (payload && typeof payload === "object") ? (payload.items ? payload : (payload.data ? payload.data : payload)) : { items: [], total_amount: 0 };
      setCart(parsedCart);
      setMessage("Produit retiré de votre panier.");
      setAlertType("success");
      
      window.dispatchEvent(new Event("cartUpdated"));
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors de la suppression de l'article.");
      setAlertType("error");
    }
  };

  const clearCart = async () => {
    try {
      const response = await api.delete("/cart/");
      const payload = response.data;
      const parsedCart = (payload && typeof payload === "object") ? (payload.items ? payload : (payload.data ? payload.data : payload)) : { items: [], total_amount: 0 };
      setCart(parsedCart);
      setMessage("Votre panier a été entièrement vidé.");
      setAlertType("success");
      
      window.dispatchEvent(new Event("cartUpdated"));
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors du vidage du panier.");
      setAlertType("error");
    }
  };

  const applyPromoCode = (e) => {
    e.preventDefault();
    if (promoCode.trim().toLowerCase() === "promo15" || promoCode.trim().toLowerCase() === "welcome") {
      setDiscount(15);
      setMessage("Code promo appliqué ! Vous bénéficiez de -15,00 € de remise.");
      setAlertType("success");
    } else if (promoCode.trim() !== "") {
      setDiscount(5);
      setMessage("Code promo valide ! Vous bénéficiez de -5,00 € de remise.");
      setAlertType("success");
    } else {
      setDiscount(0);
      setMessage("Veuillez saisir un code promo.");
      setAlertType("warning");
    }
  };

  const createOrder = async () => {
    if (!cart || cart.items.length === 0) {
      setMessage("Votre panier est vide.");
      setAlertType("warning");
      return;
    }

    setSubmittingOrder(true);
    setMessage("");

    try {
      const response = await api.post("/orders/");
      setMessage(`Félicitations ! Votre commande #${response.data.id} a été créée.`);
      setAlertType("success");
      
      window.dispatchEvent(new Event("cartUpdated"));
      await loadCart();

      // Redirect to payments
      setTimeout(() => {
        navigate("/payments", { state: { orderId: response.data.id } });
      }, 1500);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors du traitement de la commande.");
      setAlertType("error");
    } finally {
      setSubmittingOrder(false);
    }
  };

  useEffect(() => {
    loadCart();
    loadAllProductsForLookup();
  }, []);

  if (loading) {
    return <Loader message="Récupération de vos articles du panier..." />;
  }

  if (!cart) {
    return (
      <div className="cart-page-wrap">
        <EmptyState 
          title="Panier introuvable"
          description="Une anomalie s'est produite lors de l'extraction des données du panier."
          icon="🛒"
          actionLabel="Tenter de recharger"
          onAction={loadCart}
        />
      </div>
    );
  }

  const items = cart.items || [];
  const totalItemsCount = items.length;
  const totalItemsAmount = typeof cart.total_amount === "number" ? cart.total_amount : 0;
  
  // Calculate delivery & final price
  const shippingCost = totalItemsAmount > 80 ? 0 : (totalItemsAmount === 0 ? 0 : 4.90);
  const finalTotalAmount = Math.max(0, totalItemsAmount + shippingCost - discount);

  return (
    <div className="cart-page-wrap">
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <h1 className="client-page-title">Mon panier</h1>
        <p className="client-page-subtitle">Vérifiez vos articles et finalisez votre commande en toute confiance.</p>
      </div>

      {/* Alert toast */}
      {message && (
        <div className={`alert alert-${alertType} animate-fade-in`}>
          <div className="alert-icon-wrap">
            {alertType === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          </div>
          <div className="alert-content">
            <p>{message}</p>
          </div>
          <button className="alert-close-btn" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {totalItemsCount === 0 ? (
        <div className="empty-state">
          <div className="icon">🛒</div>
          <h3>Votre panier est vide</h3>
          <p>Vous n'avez actuellement aucun article dans votre panier. Explorez notre catalogue intelligent pour trouver des produits intéressants.</p>
          <div style={{ display: "flex", gap: "12px" }}>
            <button className="empty-state-btn" onClick={() => navigate("/products")}>
              Découvrir les produits
            </button>
            <button className="empty-state-btn" style={{ backgroundColor: "var(--color-ai-purple)" }} onClick={() => navigate("/client/recommendations")}>
              Voir recommandations IA
            </button>
          </div>
        </div>
      ) : (
        <div className="cart-layout">
          {/* Left: Cart Items List */}
          <div className="cart-table-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItem: "center", borderBottom: "1px solid var(--color-border-slate)", paddingBottom: "16px", marginBottom: "16px" }}>
              <span style={{ fontWeight: "700", fontSize: "15px" }}>🛒 {totalItemsCount} articles sélectionnés</span>
            </div>

            <div className="cart-items-list">
              {items.map((item) => {
                const totalItemPrice = item.unit_price * item.quantity;
                const prodInfo = productsLookup[item.product_id] || {};
                
                return (
                  <div key={item.id} className="cart-item-row animate-fade-in">
                    <div className="cart-item-info">
                      <img 
                        src={getProductImageUrl(prodInfo)} 
                        alt={prodInfo.description || "Article"} 
                        className="cart-item-img" 
                        onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"; }}
                      />
                      
                      <div className="cart-item-details">
                        <h4>{prodInfo.description || `Article #${item.product_id}`}</h4>
                        <p>Stock Code: {prodInfo.stock_code || "N/A"}</p>
                        <div className="cart-item-stock-status">En stock</div>
                      </div>
                    </div>

                    <div className="cart-item-quantity">
                      <button 
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={12} />
                      </button>
                      <span className="cart-qty-val">{item.quantity}</span>
                      <button 
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="cart-item-pricing">
                      <span className="cart-item-price-unit">{Number(item.unit_price).toFixed(2)} € / u</span>
                      <div className="cart-item-price-total">{totalItemPrice.toFixed(2)} €</div>
                    </div>

                    <button 
                      className="cart-item-delete-btn" 
                      onClick={() => deleteItem(item.id)}
                      title="Retirer l'article"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions of Left side */}
            <div className="cart-actions-row">
              <button className="product-btn-detail" onClick={() => navigate("/products")}>
                Continuer mes achats
              </button>
              
              <button className="product-btn-detail" style={{ color: "var(--color-danger-red)", border: "1px solid rgba(239,68,68,0.2)" }} onClick={clearCart}>
                <Trash2 size={14} style={{ marginRight: "4px" }} /> Vider le panier
              </button>
            </div>
          </div>

          {/* Right: Summary sticky column */}
          <div className="cart-summary-card">
            <h3 style={{ fontSize: "16px", fontWeight: "700", borderBottom: "1px solid var(--color-border-slate)", paddingBottom: "12px", marginBottom: "20px" }}>Résumé de commande</h3>
            
            <div className="cart-summary-row">
              <span>Sous-total articles</span>
              <span style={{ fontWeight: "600", color: "var(--color-text-dark)" }}>{totalItemsAmount.toFixed(2)} €</span>
            </div>
            
            <div className="cart-summary-row">
              <span>Frais de livraison</span>
              <span style={{ fontWeight: "600", color: shippingCost === 0 ? "var(--color-success-green)" : "var(--color-text-dark)" }}>
                {shippingCost === 0 ? "Offerte" : `${shippingCost.toFixed(2)} €`}
              </span>
            </div>

            {discount > 0 && (
              <div className="cart-summary-row saving">
                <span>Réduction</span>
                <span>-{discount.toFixed(2)} €</span>
              </div>
            )}

            <div className="cart-summary-row" style={{ fontSize: "12px", color: "var(--color-text-gray)", marginTop: "-4px" }}>
              {totalItemsAmount >= 80 ? "Félicitations ! La livraison vous est offerte 🎉" : `Ajoutez ${(80 - totalItemsAmount).toFixed(2)} € pour la livraison gratuite.`}
            </div>

            {discount > 0 && (
              <div className="cart-summary-row saving" style={{ fontSize: "13px", marginTop: "12px" }}>
                <span>Vous économisez :</span>
                <span>{discount.toFixed(2)} €</span>
              </div>
            )}

            <div className="cart-summary-row total">
              <span>Total TTC</span>
              <span>{finalTotalAmount.toFixed(2)} €</span>
            </div>
            
            <div className="cart-summary-row" style={{ fontSize: "12px", color: "var(--color-text-gray)", marginTop: "-12px", marginBottom: "20px" }}>
              TVA incluse
            </div>

            <form onSubmit={applyPromoCode} style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
              <input 
                type="text" 
                placeholder="Code promo" 
                value={promoCode} 
                onChange={(e) => setPromoCode(e.target.value)} 
                style={{ padding: "8px 12px", border: "1px solid var(--color-border-slate)", borderRadius: "8px", flex: 1, fontSize: "13px" }}
              />
              <button type="submit" className="product-btn-detail" style={{ background: "#f8fafc" }}>
                Appliquer
              </button>
            </form>

            <button 
              className="cart-summary-btn"
              onClick={createOrder}
              disabled={submittingOrder}
            >
              {submittingOrder ? "Création..." : "Créer la commande"} <ArrowRight size={16} />
            </button>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "11px", color: "var(--color-text-gray)", marginTop: "20px" }}>
              <ShieldCheck size={14} className="text-green" /> <span>Paiement 100% sécurisé • Données protégées et cryptées</span>
            </div>
          </div>
        </div>
      )}

      {/* Trust banner */}
      <div className="client-card" style={{ display: "flex", justifyContent: "space-around", alignItem: "center", padding: "20px", marginTop: "32px", textAlign: "center" }}>
        <div>
          <h5 style={{ fontSize: "14px", fontWeight: "700" }}>🚀 Livraison rapide</h5>
          <p style={{ fontSize: "12px", color: "var(--color-text-gray)", marginTop: "4px" }}>Chez vous sous 24h à 48h</p>
        </div>
        <div style={{ borderLeft: "1px solid var(--color-border-slate)", paddingLeft: "32px" }}>
          <h5 style={{ fontSize: "14px", fontWeight: "700" }}>🔄 Retours faciles</h5>
          <p style={{ fontSize: "12px", color: "var(--color-text-gray)", marginTop: "4px" }}>30 jours pour changer d'avis</p>
        </div>
        <div style={{ borderLeft: "1px solid var(--color-border-slate)", paddingLeft: "32px" }}>
          <h5 style={{ fontSize: "14px", fontWeight: "700" }}>📞 Support client 7j/7</h5>
          <p style={{ fontSize: "12px", color: "var(--color-text-gray)", marginTop: "4px" }}>Une équipe IA et humaine disponible</p>
        </div>
      </div>
    </div>
  );
}