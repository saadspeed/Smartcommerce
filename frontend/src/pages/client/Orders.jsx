import React, { useEffect, useState } from "react";
import api from "../../api/api";
import Loader from "../../components/client/Loader";
import EmptyState from "../../components/client/EmptyState";
import StatusBadge from "../../components/client/StatusBadge";
import { 
  Package, Calendar, MapPin, CreditCard, ShieldAlert, CheckCircle, 
  AlertCircle, ShoppingBag, Printer, ChevronRight, Download
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getProductImageUrl } from "../../utils/productUtils";

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [productsLookup, setProductsLookup] = useState({});
  const [activeFilter, setActiveFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await api.get("/orders/");
      const data = response.data || [];
      const sorted = [...data].sort((a, b) => b.id - a.id);
      setOrders(sorted);
      setFilteredOrders(sorted);
      
      if (sorted.length > 0) {
        loadOrderDetail(sorted[0].id);
      }
    } catch (error) {
      console.error("Erreur chargement commandes:", error);
      setMessage("Erreur lors de la récupération de votre historique de commandes.");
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

  const loadOrderDetail = async (orderId) => {
    setLoadingDetail(true);
    setMessage("");

    try {
      const response = await api.get(`/orders/${orderId}`);
      setSelectedOrder(response.data);
    } catch (error) {
      console.error("Erreur chargement détail commande:", error);
      setMessage("Impossible d'extraire les détails de la commande.");
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    loadOrders();
    loadAllProductsForLookup();
  }, []);

  // Filter logic
  useEffect(() => {
    if (activeFilter === "all") {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(
        orders.filter((o) => String(o.status).toLowerCase() === activeFilter.toLowerCase())
      );
    }
  }, [activeFilter, orders]);

  const handlePayRedirect = (orderId) => {
    navigate("/payments", { state: { orderId: orderId } });
  };

  const getTimelineStages = (status) => {
    const norm = String(status).toLowerCase();
    
    // Status normalization logic
    const isPaid = norm === "paid" || norm === "delivered";
    const isReview = norm === "review";
    const isBlocked = norm === "blocked";
    
    return [
      { label: "Commande créée", desc: "Votre commande a bien été enregistrée", completed: true },
      { label: "Paiement validé", desc: isPaid ? "Transaction confirmée avec succès" : (isBlocked ? "Transaction rejetée" : "En attente de paiement"), completed: isPaid || isReview || isBlocked, error: isBlocked },
      { label: "Vérification fraude", desc: isBlocked ? "Transaction bloquée par la sécurité" : (isReview ? "Vérification complémentaire par l'agent IA" : "Vérification de sécurité effectuée"), completed: isPaid || isReview || isBlocked, active: isReview, error: isBlocked },
      { label: "En préparation", desc: isPaid ? "Votre colis est en cours de colisage" : "En attente des validations préalables", completed: isPaid },
      { label: "Expédiée / Livrée", desc: norm === "delivered" ? "Colis livré à votre domicile" : (isPaid ? "Colis remis au transporteur" : "Livraison en attente"), completed: norm === "delivered" }
    ];
  };

  return (
    <div className="orders-center-page animate-fade-in">
      <div style={{ marginBottom: "28px" }}>
        <h1 className="client-page-title">Mes commandes</h1>
        <p className="client-page-subtitle">Suivez l'état de vos commandes et consultez tous les détails de livraison.</p>
      </div>

      {message && (
        <div className="alert alert-error animate-fade-in">
          <div className="alert-icon-wrap"><AlertCircle size={18} /></div>
          <div className="alert-content"><p>{message}</p></div>
          <button className="alert-close-btn" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState 
          title="Aucune commande passée"
          description="Vous n'avez pas encore validé de commande sur notre boutique. Vos commandes validées apparaîtront ici pour votre suivi."
          icon="📦"
          actionLabel="Faire des achats"
          onAction={() => navigate("/products")}
        />
      ) : (
        <>
          {/* Filter pills toolbar */}
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "28px" }}>
            {["all", "pending", "paid", "review", "blocked"].map((filter) => {
              const count = filter === "all" 
                ? orders.length 
                : orders.filter((o) => String(o.status).toLowerCase() === filter).length;
              
              const labelMap = {
                all: "Toutes",
                pending: "En attente",
                paid: "Payées",
                review: "Révision",
                blocked: "Bloquées"
              };

              return (
                <button
                  key={filter}
                  className={`category-chip ${activeFilter === filter ? "active" : ""}`}
                  onClick={() => setActiveFilter(filter)}
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <span>{labelMap[filter]}</span>
                  <span style={{ fontSize: "11px", opacity: 0.8, background: activeFilter === filter ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.05)", padding: "2px 6px", borderRadius: "10px" }}>{count}</span>
                </button>
              );
            })}
          </div>

          {/* Master Detail Split layout */}
          <div className="order-layout">
            
            {/* Left Column: Orders List */}
            <div className="order-list">
              {filteredOrders.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", color: "var(--color-text-gray)" }}>
                  <Package size={32} style={{ margin: "0 auto 12px" }} />
                  <p>Aucune commande avec ce statut.</p>
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const isActive = selectedOrder?.id === order.id;
                  const dateStr = new Date(order.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric", month: "short", year: "numeric"
                  });

                  return (
                    <div 
                      key={order.id} 
                      className={`order-card ${isActive ? "active" : ""}`}
                      onClick={() => loadOrderDetail(order.id)}
                    >
                      <div className="order-card-header">
                        <span className="order-card-code">Commande #SC-2025-04{order.id}</span>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="order-card-meta">
                        <span>Date : {dateStr}</span>
                        <span>•</span>
                        <span>{order.items?.length || 0} articles</span>
                      </div>
                      <div className="order-card-footer">
                        <span className="order-card-price">{Number(order.total_amount).toFixed(2)} €</span>
                        <ChevronRight size={16} style={{ color: "var(--color-text-gray)" }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Column: Order Detail View */}
            <div className="order-detail-card">
              {loadingDetail ? (
                <Loader message="Extraction des pièces de la commande..." />
              ) : selectedOrder ? (
                <div>
                  {/* Title & Status */}
                  <div className="order-detail-header">
                    <div>
                      <h3>Détails de la Commande #SC-2025-04{selectedOrder.id}</h3>
                      <p>Date de commande : {new Date(selectedOrder.created_at).toLocaleString()}</p>
                    </div>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button className="product-btn-detail" onClick={() => window.print()} title="Imprimer le récapitulatif">
                        <Printer size={14} />
                      </button>
                      <StatusBadge status={selectedOrder.status} />
                    </div>
                  </div>

                  {/* Information blocks row */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
                    <div className="client-card" style={{ padding: "18px", margin: 0, background: "#f8fafc" }}>
                      <h5 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                        <CreditCard size={15} style={{ color: "var(--color-primary-blue)" }} /> Moyen de paiement
                      </h5>
                      <p style={{ fontSize: "13px", color: "var(--color-text-dark)" }}>Visa se terminant par **** 4242</p>
                      <p style={{ fontSize: "12px", color: "var(--color-text-gray)", marginTop: "4px" }}>Transaction ID: SC-TXN-{selectedOrder.id}</p>
                    </div>

                    <div className="client-card" style={{ padding: "18px", margin: 0, background: "#f8fafc" }}>
                      <h5 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                        <MapPin size={15} style={{ color: "var(--color-success-green)" }} /> Options de livraison
                      </h5>
                      <p style={{ fontSize: "13px", color: "var(--color-text-dark)" }}>Standard / Colissimo à domicile</p>
                      <button className="product-btn-detail" style={{ padding: "4px 8px", fontSize: "11px", marginTop: "8px", display: "flex", alignItems: "center", gap: "4px" }}>
                        <Download size={12} /> Télécharger la facture PDF
                      </button>
                    </div>
                  </div>

                  {/* Stepper Timeline */}
                  <div style={{ marginBottom: "32px", borderBottom: "1px solid var(--color-border-slate)", paddingBottom: "24px" }}>
                    <h4 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "16px" }}>Suivi de votre commande</h4>
                    <div className="order-timeline">
                      {getTimelineStages(selectedOrder.status).map((stage, idx) => (
                        <div key={idx} className={`timeline-step ${stage.completed ? "completed" : ""} ${stage.active ? "active" : ""} ${stage.error ? "error" : ""}`}>
                          <div className="timeline-marker">
                            {stage.completed ? "✓" : idx + 1}
                          </div>
                          <div className="timeline-info">
                            <h5>{stage.label}</h5>
                            <p>{stage.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* List of items */}
                  <div>
                    <h4 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "16px" }}>Articles commandés ({selectedOrder.items?.length || 0})</h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {selectedOrder.items && selectedOrder.items.length > 0 ? (
                        selectedOrder.items.map((item) => {
                          const prod = productsLookup[item.product_id] || {};
                          return (
                            <div key={item.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", border: "1px solid var(--color-border-slate)", borderRadius: "8px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                <img 
                                  src={getProductImageUrl(prod)} 
                                  alt={prod.description} 
                                  style={{ width: "40px", height: "40px", objectFit: "contain" }} 
                                  onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"; }}
                                />
                                <div>
                                  <span style={{ fontSize: "14px", fontWeight: "600", display: "block" }}>{prod.description || `Article #${item.product_id}`}</span>
                                  <span style={{ fontSize: "12px", color: "var(--color-text-gray)" }}>SKU : {prod.stock_code || "N/A"}</span>
                                </div>
                              </div>
                              <div style={{ textAlign: "right" }}>
                                <span style={{ fontSize: "13px", color: "var(--color-text-gray)", display: "block" }}>{Number(item.unit_price).toFixed(2)} € × {item.quantity}</span>
                                <span style={{ fontSize: "14px", fontWeight: "700" }}>{Number(item.unit_price * item.quantity).toFixed(2)} €</span>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div style={{ padding: "16px", color: "var(--color-text-gray)" }}>Aucun article trouvé.</div>
                      )}
                    </div>
                  </div>

                  {/* Summary Total */}
                  <div style={{ marginTop: "24px", borderTop: "1px solid var(--color-border-slate)", paddingTop: "16px", maxWidth: "300px", marginLeft: "auto" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--color-text-gray)", marginBottom: "8px" }}>
                      <span>Sous-total</span>
                      <span>{Number(selectedOrder.total_amount).toFixed(2)} €</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--color-text-gray)", marginBottom: "8px" }}>
                      <span>Frais de livraison</span>
                      <span style={{ color: "var(--color-success-green)", fontWeight: "600" }}>Offerte</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "16px", fontWeight: "700", color: "var(--color-text-dark)", borderTop: "1px dashed var(--color-border-slate)", paddingTop: "10px", marginTop: "10px" }}>
                      <span>Total Payé</span>
                      <span>{Number(selectedOrder.total_amount).toFixed(2)} €</span>
                    </div>
                  </div>

                  {/* Warnings or actions panel */}
                  {String(selectedOrder.status).toLowerCase() === "pending" && (
                    <div style={{ marginTop: "32px", padding: "20px", background: "#fffbeb", border: "1px solid #fef3c7", borderRadius: "12px", display: "flex", gap: "16px" }}>
                      <span style={{ fontSize: "24px" }}>🛡️</span>
                      <div>
                        <h5 style={{ fontSize: "14px", fontWeight: "700", color: "#92400e" }}>Règlement en attente</h5>
                        <p style={{ fontSize: "13px", color: "#b45309", marginTop: "4px", marginBottom: "12px" }}>Cette commande est enregistrée dans le système mais n'est pas encore payée. Réglez-la maintenant pour lancer l'analyse fraude IA et expédier vos produits.</p>
                        <button 
                          className="product-btn-add"
                          onClick={() => handlePayRedirect(selectedOrder.id)}
                        >
                          <CreditCard size={14} style={{ marginRight: "6px" }} /> Régler la commande
                        </button>
                      </div>
                    </div>
                  )}

                  {String(selectedOrder.status).toLowerCase() === "blocked" && (
                    <div style={{ marginTop: "32px", padding: "20px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", display: "flex", gap: "16px" }}>
                      <span style={{ fontSize: "24px" }}>⚠️</span>
                      <div>
                        <h5 style={{ fontSize: "14px", fontWeight: "700", color: "#991b1b" }}>Commande Bloquée par la Sécurité</h5>
                        <p style={{ fontSize: "13px", color: "#b91c1c", marginTop: "4px" }}>Notre Fraud Agent a détecté un niveau de risque excessif lors de la transaction. La commande est en cours de révision manuelle par l'équipe d'administration.</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 0", color: "var(--color-text-gray)" }}>
                  <Package size={48} style={{ marginBottom: "16px" }} />
                  <h4>Sélectionnez une commande</h4>
                  <p style={{ fontSize: "13px" }}>Cliquez sur une commande à gauche pour examiner son statut.</p>
                </div>
              )}
            </div>

          </div>
        </>
      )}
    </div>
  );
}