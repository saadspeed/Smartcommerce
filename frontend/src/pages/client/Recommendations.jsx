import React, { useEffect, useState } from "react";
import api from "../../api/api";
import { useAuth } from "../../auth/AuthContext";
import Loader from "../../components/client/Loader";
import EmptyState from "../../components/client/EmptyState";
import ProductCard from "../../components/client/ProductCard";
import { Sparkles, Cpu, Target } from "lucide-react";

const DEFAULT_TOP_K = 10;
export default function Recommendations() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState("info");
  const [rawResult, setRawResult] = useState(null);

  const mapRecommendedProduct = (p, index) => {
    const description = p.description || p.product_name || p.name || "Produit recommandé";
    const product_id = p.product_id || p.id || p.item_id || null;
    const stock_code = p.stock_code || p.product_code || "N/A";
    
    const priceVal = p.unit_price !== undefined ? p.unit_price :
                     (p.price !== undefined ? p.price :
                     (p.average_price !== undefined ? p.average_price :
                     (p.avg_price !== undefined ? p.avg_price : null)));
    const unit_price = priceVal !== null ? Number(priceVal) : null;

    const review_count = p.review_count !== undefined ? p.review_count : 
                          (p.reviews !== undefined ? p.reviews : null);
    
    const rating = p.rating !== undefined ? Number(p.rating) : null;
    const image_url = p.image_url || p.image || "";
    
    const als_score = p.als_score !== undefined ? Number(p.als_score) : null;
    const hybrid_score = p.hybrid_score !== undefined ? Number(p.hybrid_score) : null;

    return {
      id: product_id || `rec-${index}-${stock_code}`,
      product_id,
      stock_code,
      description,
      category: p.category || "",
      country: p.country || "",
      unit_price,
      rating,
      review_count,
      image_url,
      als_score,
      hybrid_score,
      isAiRecommended: true
    };
  };

  const loadRecommendations = async () => {
    if (!user?.customer_id) {
      setMessage("Veuillez vous connecter pour générer des recommandations.");
      setAlertType("error");
      return;
    }

    setLoading(true);
    setMessage("");
    setRecommendations([]);
    setRawResult(null);

    try {
      const response = await api.post("/agents/recommendations", {
        customer_id: user.customer_id,
        top_k: DEFAULT_TOP_K,
      });

      setRawResult(response.data);

      const productsRaw = response.data?.data?.recommended_products || response.data?.recommended_products || [];
      const mapped = productsRaw.map((p, idx) => mapRecommendedProduct(p, idx));
      setRecommendations(mapped);

      if (mapped.length === 0) {
        setMessage(
          response.data?.data?.message ||
            "Aucune recommandation personnalisée disponible pour ce profil."
        );
        setAlertType("info");
      }
    } catch (error) {
      console.error(error);
      setMessage("Une erreur est survenue lors de la génération des recommandations.");
      setAlertType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.customer_id) {
      loadRecommendations();
    }
  }, [user]);

  const addToCart = async (productIdOrProduct) => {
    setMessage("");

    let productId = null;
    if (productIdOrProduct && typeof productIdOrProduct === "object") {
      productId = productIdOrProduct.product_id || productIdOrProduct.id;
    } else {
      productId = productIdOrProduct;
    }

    if (!productId || String(productId).startsWith("rec-")) {
      setMessage("Ce produit recommandé ne contient pas d'identifiant produit valide. Impossible de l'ajouter au panier.");
      setAlertType("warning");
      return;
    }

    try {
      await api.post("/cart/items", {
        product_id: productId,
        quantity: 1,
      });

      setMessage("Produit recommandé ajouté au panier !");
      setAlertType("success");

      window.dispatchEvent(new Event("cartUpdated"));

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors de l'ajout au panier.");
      setAlertType("error");
    }
  };
  return (
    <div className="recommendations-ai-page">
      <div className="store-page-header">
        <div>
          <h1 className="store-page-title">Recommandations Personnalisées IA</h1>
          <p className="store-page-subtitle">
            Produits calibrés pour vous par le moteur collaboratif ALS + XGBoost Hybrid Re-Ranker
          </p>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${alertType} animate-fade-in`}>
          <div className="alert-content">
            <p>{message}</p>
          </div>
          <button className="alert-close-btn" onClick={() => setMessage("")}>
            ×
          </button>
        </div>
      )}

      <div className="ai-split-layout">
        <div className="ai-catalog-left">
          <div className="client-card ai-control-card">
            <h3 className="card-lbl-title">🧠 Paramétrage de l'Agent Recommender</h3>

            <div className="control-form-inline">
              <div className="form-group flex-2">
                <label className="form-label">ID Client Analysé</label>
                <input
                  type="text"
                  value={user?.customer_id || "Non connecté"}
                  disabled
                  className="code-input"
                />
              </div>

              <button
                className="ai-generate-pulse-btn"
                onClick={loadRecommendations}
                disabled={loading}
              >
                <Sparkles size={16} />
                <span>
                  {loading
                    ? "Génération en cours..."
                    : "Générer mes recommandations"}
                </span>
              </button>
            </div>

            {rawResult && (
              <div className="ai-agent-metadata-bar animate-fade-in">
                <span className="metadata-badge purple">
                  🤖 Agent: {rawResult.agent || "Recommendation Agent"}
                </span>
                <span className="metadata-badge info">
                  Intention: {rawResult.intent || "recommendation"}
                </span>
                <span className="metadata-badge success">
                  Status: {rawResult.status}
                </span>
              </div>
            )}
          </div>

          {loading ? (
            <Loader message="L'agent IA analyse votre profil client et compile les scores XGBoost..." />
          ) : recommendations.length > 0 ? (
            <div className="store-catalog-grid">
              {recommendations.map((product, index) => (
                <ProductCard
                  key={`${product.stock_code || product.id || index}-${index}`}
                  product={product}
                  onAction={addToCart}
                  actionText="Ajouter"
                  isAiRecommended={true}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Aucune recommandation générée"
              description="Cliquez sur “Générer mes recommandations” pour déclencher le pipeline de calcul d’affinités latentes ALS."
              icon="🤖"
              actionLabel="Lancer le calcul"
              onAction={loadRecommendations}
            />
          )}
        </div>

        <div className="ai-explanations-right">
          <div className="client-card ai-explanation-card-premium">
            <div className="card-glass-glow-header">
              <Cpu size={24} className="icon-glow text-purple" />
              <h4>Pipeline ALS + XGBoost</h4>
            </div>

            <p className="card-desc">
              Notre moteur d'intelligence artificielle emploie une architecture hybride en deux temps
              pour classifier vos futures intentions d'achat.
            </p>

            <div className="pipeline-stepper">
              <div className="pipeline-step">
                <div className="step-num">1</div>
                <div className="step-meta">
                  <h5>Profiling client</h5>
                  <p>
                    Votre historique d'achats est analysé : produits consultés, fréquences,
                    montants et préférences d'achat.
                  </p>
                </div>
              </div>

              <div className="pipeline-step">
                <div className="step-num">2</div>
                <div className="step-meta">
                  <h5>Alternating Least Squares</h5>
                  <p>
                    Le filtrage collaboratif extrait les affinités produits latentes à partir
                    des comportements similaires.
                  </p>
                </div>
              </div>

              <div className="pipeline-step">
                <div className="step-num">3</div>
                <div className="step-meta">
                  <h5>Reranking par XGBoost</h5>
                  <p>
                    Le modèle XGBoost réordonne les meilleurs articles selon le score ALS,
                    la popularité, le prix et le profil client.
                  </p>
                </div>
              </div>
            </div>

            <div className="pipeline-footer-badge">
              <Target size={16} className="text-purple" />
              <span>Top {DEFAULT_TOP_K} recommandations personnalisées</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}