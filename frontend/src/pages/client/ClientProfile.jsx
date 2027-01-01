import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import api from "../../api/api";
import Loader from "../../components/client/Loader";
import { 
  Package, CreditCard, ShoppingCart, Sparkles, ChevronRight, 
  ArrowRight, ShieldCheck, Search, ShoppingBag 
} from "lucide-react";
import { getProductImageUrl } from "../../utils/productUtils";

export default function ClientProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [kpis, setKpis] = useState({
    orders: 0,
    payments: 0,
    cartItems: 0,
    recs: 24
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    
    // 1. Fetch profile details
    try {
      const response = await api.get("/client/profile");
      setProfile(response.data);
    } catch (err) {
      console.error("Erreur chargement profil client:", err);
    }

    // 2. Fetch cart count
    let cartCount = 0;
    try {
      const response = await api.get("/cart/");
      if (response.data) {
        cartCount = Array.isArray(response.data.items) 
          ? response.data.items.length 
          : (response.data.total_items || 0);
      }
    } catch (err) {
      console.warn("Erreur cart count fallback:", err);
    }

    // 3. Fetch orders count
    let ordersCount = 0;
    try {
      const response = await api.get("/orders/");
      if (response.data && Array.isArray(response.data)) {
        ordersCount = response.data.length;
      }
    } catch (err) {
      console.warn("Erreur orders count fallback:", err);
    }

    // 4. Fetch payments count
    let paymentsCount = 0;
    try {
      const response = await api.get("/payments/");
      if (response.data && Array.isArray(response.data)) {
        paymentsCount = response.data.length;
      }
    } catch (err) {
      console.warn("Erreur payments count fallback:", err);
    }

    // 5. Fetch recommended products
    try {
      const response = await api.get("/products/?skip=0&limit=5");
      setRecommendedProducts(response.data || []);
    } catch (err) {
      console.warn("Erreur produits recommandés:", err);
    }

    setKpis({
      orders: ordersCount,
      payments: paymentsCount,
      cartItems: cartCount,
      recs: 24
    });

    setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const addToCart = async (productId) => {
    try {
      await api.post("/cart/items", {
        product_id: productId,
        quantity: 1,
      });
      // Trigger Topbar update
      window.dispatchEvent(new Event("cartUpdated"));
      // Refresh count locally
      setKpis(prev => ({ ...prev, cartItems: prev.cartItems + 1 }));
    } catch (error) {
      console.error("Erreur ajout au panier depuis le dashboard:", error);
    }
  };

  if (loading) {
    return <Loader message="Chargement des informations de votre tableau de bord..." />;
  }

  const username = profile?.user?.username || user?.username || "customer_14880";

  return (
    <div className="client-dashboard-page animate-fade-in">
      <div style={{ marginBottom: "28px" }}>
        <h1 className="client-page-title">Tableau de bord client</h1>
        <p className="client-page-subtitle">Bienvenue ! Voici un aperçu de votre activité et de vos services SmartCommerce AI.</p>
      </div>

      {/* 4 KPIs grid */}
      <div className="kpi-grid">
        <div className="kpi-card" onClick={() => navigate("/orders")}>
          <div className="kpi-card-left">
            <div className="kpi-icon-wrap green">
              <Package size={20} />
            </div>
            <div>
              <span className="kpi-info-lbl">Commandes</span>
              <div className="kpi-info-val">{kpis.orders}</div>
            </div>
          </div>
          <div className="kpi-card-right">
            <span className="kpi-trend up">+20%</span>
            <ChevronRight size={16} className="kpi-chevron" />
          </div>
        </div>

        <div className="kpi-card" onClick={() => navigate("/payments")}>
          <div className="kpi-card-left">
            <div className="kpi-icon-wrap blue">
              <CreditCard size={20} />
            </div>
            <div>
              <span className="kpi-info-lbl">Paiements</span>
              <div className="kpi-info-val">{kpis.payments}</div>
            </div>
          </div>
          <div className="kpi-card-right">
            <span className="kpi-trend up">+12%</span>
            <ChevronRight size={16} className="kpi-chevron" />
          </div>
        </div>

        <div className="kpi-card" onClick={() => navigate("/cart")}>
          <div className="kpi-card-left">
            <div className="kpi-icon-wrap orange">
              <ShoppingCart size={20} />
            </div>
            <div>
              <span className="kpi-info-lbl">Panier</span>
              <div className="kpi-info-val">{kpis.cartItems}</div>
            </div>
          </div>
          <div className="kpi-card-right">
            <span className="kpi-trend down">-5%</span>
            <ChevronRight size={16} className="kpi-chevron" />
          </div>
        </div>

        <div className="kpi-card" onClick={() => navigate("/client/recommendations")}>
          <div className="kpi-card-left">
            <div className="kpi-icon-wrap purple">
              <Sparkles size={20} />
            </div>
            <div>
              <span className="kpi-info-lbl">Recommandations</span>
              <div className="kpi-info-val">{kpis.recs}</div>
            </div>
          </div>
          <div className="kpi-card-right">
            <span className="kpi-trend up">+35%</span>
            <ChevronRight size={16} className="kpi-chevron" />
          </div>
        </div>
      </div>

      {/* Main split grid */}
      <div className="dashboard-grid-2cols">
        {/* Left column: Recent activities */}
        <div className="client-card" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid var(--color-border-slate)", paddingBottom: "12px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "700" }}>Activité récente</h3>
            <Link to="/orders" style={{ fontSize: "13px", fontWeight: "600", color: "var(--color-primary-blue)", display: "flex", alignItems: "center" }}>
              Voir tout <ArrowRight size={14} style={{ marginLeft: "4px" }} />
            </Link>
          </div>

          <div className="dashboard-list-item">
            <div className="dashboard-list-item-left">
              <div className="dashboard-item-avatar" style={{ color: "var(--color-success-green)" }}>
                <Package size={18} />
              </div>
              <div className="dashboard-item-text">
                <div className="title">Commande #SC-2025-0412</div>
                <div className="subtitle">3 articles • Livraison standard</div>
              </div>
            </div>
            <div className="dashboard-list-item-right">
              <span className="status-badge paid" style={{ fontSize: "11px", padding: "2px 8px" }}>Livrée</span>
              <div className="dashboard-item-date" style={{ marginTop: "4px" }}>Aujourd'hui, 10:24</div>
            </div>
          </div>

          <div className="dashboard-list-item">
            <div className="dashboard-list-item-left">
              <div className="dashboard-item-avatar" style={{ color: "var(--color-primary-blue)" }}>
                <CreditCard size={18} />
              </div>
              <div className="dashboard-item-text">
                <div className="title">Paiement reçu</div>
                <div className="subtitle">Visa se terminant par 4242</div>
              </div>
            </div>
            <div className="dashboard-list-item-right">
              <div className="dashboard-item-amount">29,99 €</div>
              <div className="dashboard-item-date">Aujourd'hui, 10:23</div>
            </div>
          </div>

          <div className="dashboard-list-item">
            <div className="dashboard-list-item-left">
              <div className="dashboard-list-item-left">
                <div className="dashboard-item-avatar" style={{ color: "var(--color-success-green)" }}>
                  <Package size={18} />
                </div>
                <div className="dashboard-item-text">
                  <div className="title">Commande #SC-2025-0411</div>
                  <div className="subtitle">2 articles • Livraison Colissimo</div>
                </div>
              </div>
            </div>
            <div className="dashboard-list-item-right">
              <span className="status-badge paid" style={{ fontSize: "11px", padding: "2px 8px" }}>Livrée</span>
              <div className="dashboard-item-date" style={{ marginTop: "4px" }}>Hier, 18:45</div>
            </div>
          </div>

          <div className="dashboard-list-item">
            <div className="dashboard-list-item-left">
              <div className="dashboard-item-avatar" style={{ color: "var(--color-primary-blue)" }}>
                <CreditCard size={18} />
              </div>
              <div className="dashboard-item-text">
                <div className="title">Paiement reçu</div>
                <div className="subtitle">PayPal</div>
              </div>
            </div>
            <div className="dashboard-list-item-right">
              <div className="dashboard-item-amount">179,98 €</div>
              <div className="dashboard-item-date">Hier, 18:44</div>
            </div>
          </div>

          <div className="dashboard-list-item">
            <div className="dashboard-list-item-left">
              <div className="dashboard-list-item-left">
                <div className="dashboard-item-avatar" style={{ color: "var(--color-warning-orange)" }}>
                  <Package size={18} />
                </div>
                <div className="dashboard-item-text">
                  <div className="title">Commande #SC-2025-0410</div>
                  <div className="subtitle">1 article • En attente de paiement</div>
                </div>
              </div>
            </div>
            <div className="dashboard-list-item-right">
              <span className="status-badge pending" style={{ fontSize: "11px", padding: "2px 8px" }}>En cours</span>
              <div className="dashboard-item-date" style={{ marginTop: "4px" }}>Il y a 2 jours</div>
            </div>
          </div>
        </div>

        {/* Right column: Quick actions */}
        <div className="client-card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px", borderBottom: "1px solid var(--color-border-slate)", paddingBottom: "12px" }}>Actions rapides</h3>
          <div className="quick-actions-list">
            <Link to="/products" className="quick-action-row">
              <div className="quick-action-left">
                <ShoppingBag size={18} className="quick-action-icon-decor" />
                <span>Explorer les produits</span>
              </div>
              <ChevronRight size={16} style={{ color: "#94a3b8" }} />
            </Link>

            <Link to="/cart" className="quick-action-row">
              <div className="quick-action-left">
                <ShoppingCart size={18} className="quick-action-icon-decor" />
                <span>Voir mon panier</span>
              </div>
              <ChevronRight size={16} style={{ color: "#94a3b8" }} />
            </Link>

            <Link to="/orders" className="quick-action-row">
              <div className="quick-action-left">
                <Package size={18} className="quick-action-icon-decor" />
                <span>Mes commandes</span>
              </div>
              <ChevronRight size={16} style={{ color: "#94a3b8" }} />
            </Link>

            <Link to="/client/recommendations" className="quick-action-row">
              <div className="quick-action-left">
                <Sparkles size={18} className="quick-action-icon-decor" style={{ color: "var(--color-ai-purple)" }} />
                <span>Recommandations IA</span>
              </div>
              <ChevronRight size={16} style={{ color: "#94a3b8" }} />
            </Link>

            <Link to="/products" className="quick-action-row">
              <div className="quick-action-left">
                <Search size={18} className="quick-action-icon-decor" />
                <span>Besoin de quelque chose ?</span>
              </div>
              <ChevronRight size={16} style={{ color: "#94a3b8" }} />
            </Link>
          </div>
        </div>
      </div>

      {/* Your IA Experience section */}
      <div className="client-card" style={{ padding: "28px" }}>
        <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>Votre expérience IA</h3>
        <div className="ai-experience-grid">
          <div className="ai-experience-card" style={{ borderLeft: "4px solid var(--color-ai-purple)" }}>
            <h4><Sparkles size={16} style={{ color: "var(--color-ai-purple)" }} /> Recommandations personnalisées</h4>
            <p style={{ marginTop: "8px" }}>Nos algorithmes IA analysent vos préférences pour vous proposer les meilleurs produits.</p>
          </div>
          <div className="ai-experience-card" style={{ borderLeft: "4px solid var(--color-primary-blue)" }}>
            <h4><ShieldCheck size={16} style={{ color: "var(--color-primary-blue)" }} /> Paiements sécurisés</h4>
            <p style={{ marginTop: "8px" }}>Vos transactions sont protégées par un chiffrement SSL 256 bits et nos partenaires de confiance.</p>
          </div>
          <div className="ai-experience-card" style={{ borderLeft: "4px solid var(--color-electric-cyan)" }}>
            <h4><Search size={16} style={{ color: "var(--color-electric-cyan)" }} /> Recherche intelligente</h4>
            <p style={{ marginTop: "8px" }}>La recherche sémantique comprend votre intention pour des résultats plus pertinents.</p>
          </div>
        </div>
      </div>

      {/* Recommended for you section */}
      {recommendedProducts.length > 0 && (
        <div className="client-card" style={{ padding: "28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "700" }}>Recommandé pour vous</h3>
            <Link to="/client/recommendations" style={{ fontSize: "13px", fontWeight: "600", color: "var(--color-primary-blue)" }}>
              Voir tout
            </Link>
          </div>

          <div className="mini-products-row">
            {recommendedProducts.map((prod) => (
              <div className="mini-product-card" key={prod.id}>
                <img 
                  src={getProductImageUrl(prod)} 
                  alt={prod.description} 
                  className="mini-product-img" 
                  onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"; }}
                />
                <div className="mini-product-title" title={prod.description}>
                  {prod.description}
                </div>
                <div className="mini-product-footer">
                  <span className="mini-product-price">
                    {typeof prod.unit_price === "number" ? prod.unit_price.toFixed(2) : Number(prod.price || 0).toFixed(2)} €
                  </span>
                  <button className="mini-product-add-btn" onClick={() => addToCart(prod.id)} title="Ajouter au panier">
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}