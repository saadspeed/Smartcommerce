import React, { useState } from "react";
import api from "../../api/api";
import Loader from "../../components/client/Loader";
import EmptyState from "../../components/client/EmptyState";
import { 
  Search, Cpu, CheckCircle, AlertCircle, ShoppingCart, 
  Sparkles, BadgeInfo, BarChart3, HelpCircle, Layers 
} from "lucide-react";

export default function SemanticSearch() {
  const [query, setQuery] = useState("red mug");
  const [topK, setTopK] = useState(10);
  const [results, setResults] = useState([]);
  const [rawResult, setRawResult] = useState(null);
  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState("info");
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setMessage("Veuillez saisir une description ou expression de recherche.");
      setAlertType("warning");
      return;
    }

    setLoading(true);
    setMessage("");
    setResults([]);
    setRawResult(null);

    try {
      const response = await api.post("/agents/semantic-search", {
        query: query,
        top_k: Number(topK),
      });

      const payload = response.data;
      setRawResult(payload);

      if (payload?.status === "error") {
        setMessage(payload?.message || "Le service d'agent sémantique a renvoyé une erreur.");
        setAlertType("error");
        setResults([]);
        return;
      }

      const foundProducts = 
        payload?.data?.results ||
        payload?.data?.response?.results ||
        payload?.raw_response?.response?.results ||
        payload?.results ||
        [];

      const parsedProducts = Array.isArray(foundProducts) ? foundProducts : [];
      setResults(parsedProducts);

      if (parsedProducts.length === 0) {
        setMessage(payload?.message || payload?.data?.message || "Aucun produit similaire identifié dans notre base vectorielle.");
        setAlertType("info");
      }
    } catch (error) {
      console.error(error);
      const errorDetail = error.response?.data?.message || error.response?.data?.detail;
      setMessage(errorDetail || "Une erreur est survenue lors du traitement de la recherche sémantique.");
      setAlertType("error");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    setMessage("");
    try {
      await api.post("/cart/items", {
        product_id: productId,
        quantity: 1,
      });
      setMessage("Produit de la recherche ajouté au panier !");
      setAlertType("success");

      // Sync Topbar
      window.dispatchEvent(new Event("cartUpdated"));

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors de l'ajout au panier.");
      setAlertType("error");
    }
  };

  const quickExamples = [
    "red mug",
    "christmas decoration",
    "gifts for kitchen",
    "garden tools",
    "retro metal bag"
  ];

  return (
    <div className="semantic-search-ai-page">
      {/* Header */}
      <div className="store-page-header">
        <div>
          <h1 className="store-page-title">Recherche Sémantique IA</h1>
          <p className="store-page-subtitle">Trouvez des articles par intention ou concept grâce à notre NLP Vector Agent</p>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${alertType} animate-fade-in`}>
          <div className="alert-content"><p>{message}</p></div>
          <button className="alert-close-btn" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {/* Main split grid */}
      <div className="ai-split-layout">
        {/* Left Side: Search form console & results */}
        <div className="ai-catalog-left">
          <div className="client-card ai-search-console-card">
            <h3 className="card-lbl-title">🔍 Moteur de recherche vectoriel</h3>
            
            <form onSubmit={handleSearch} className="nlp-search-form">
              <div className="form-group flex-3">
                <label className="form-label">Recherche en langage naturel</label>
                <div className="nlp-input-wrapper">
                  <Sparkles size={16} className="sparkle-icon text-purple" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Exemple: cadeau pour maison, décoration noël, produit cuisine..."
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group flex-1">
                <label className="form-label">Matches (K)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={topK}
                  onChange={(e) => setTopK(e.target.value)}
                  disabled={loading}
                  className="number-input"
                />
              </div>

              <button type="submit" className="nlp-submit-btn" disabled={loading}>
                {loading ? "Calcul..." : "🔍 Rechercher avec l'IA"}
              </button>
            </form>

            {/* Quick examples tags */}
            <div className="search-quick-tags">
              <span className="tags-lbl">Exemples rapides :</span>
              {quickExamples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  className="quick-tag-pill"
                  onClick={() => {
                    setQuery(ex);
                    // trigger search
                    setQuery(ex);
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>

            {rawResult && (
              <div className="ai-agent-metadata-bar">
                <span className="metadata-badge purple">🤖 Agent: {rawResult.agent || "NLP Agent"}</span>
                <span className="metadata-badge info">Modèle: SentenceTransformer</span>
                <span className="metadata-badge success">Status: {rawResult.status}</span>
              </div>
            )}
          </div>

          {/* Results section */}
          {loading ? (
            <Loader message="L'agent NLP encode votre recherche et calcule les distances FAISS..." />
          ) : results.length > 0 ? (
            <div className="semantic-results-scroller">
              {results.map((product) => {
                const similarityPercent = Number(product.similarity_score * 100).toFixed(1);
                const avgPrice = typeof product.average_price === "number" ? product.average_price : 0;
                
                return (
                  <div key={`${product.stock_code}-${product.rank}`} className="client-card semantic-match-card animate-slide-down">
                    <div className="match-card-header">
                      <div className="match-rank-title">
                        <span className="rank-badge">#{product.rank}</span>
                        <h4>{product.description}</h4>
                      </div>
                      
                      <span className="semantic-match-badge">
                        <Sparkles size={12} /> {similarityPercent}% Match
                      </span>
                    </div>

                    <div className="match-card-body-metrics">
                      <div className="metric-box">
                        <span className="lbl">Code Stock</span>
                        <span className="val">{product.stock_code}</span>
                      </div>
                      
                      <div className="metric-box">
                        <span className="lbl">Prix Moyen</span>
                        <span className="val">{avgPrice.toFixed(2)} €</span>
                      </div>

                      <div className="metric-box">
                        <span className="lbl">Popularité (Commandes)</span>
                        <span className="val">{product.num_orders || 0}</span>
                      </div>

                      <div className="metric-box">
                        <span className="lbl">Quantité Vendue</span>
                        <span className="val">{product.total_quantity || 0}</span>
                      </div>
                    </div>

                    <div className="match-card-footer">
                      <div className="revenue-lbl">
                        Chiffre d'affaires généré: <strong>{Number(product.total_revenue || 0).toFixed(2)} €</strong>
                      </div>
                      <button 
                        className="match-add-cart-btn"
                        onClick={() => addToCart(product.id || product.stock_code)}
                      >
                        <ShoppingCart size={14} />
                        <span>Ajouter au panier</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            rawResult && (
              <div className="client-card debug-raw-response-card animate-slide-down" style={{ marginTop: '20px', border: '1px solid #e2e8f0', padding: '20px' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d97706', marginBottom: '12px', fontSize: '15px', fontWeight: 600 }}>
                  <HelpCircle size={16} /> Bloc Debug : Réponse brute de l'Agent
                </h4>
                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>
                  Aucun produit n'a été trouvé ou extrait. Voici l'intégralité de la réponse brute du serveur pour inspection :
                </p>
                <pre style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', overflowX: 'auto', fontSize: '12px', color: '#334155', border: '1px solid #e2e8f0', maxHeight: '400px', fontFamily: 'monospace' }}>
                  {JSON.stringify(rawResult, null, 2)}
                </pre>
              </div>
            )
          )}
        </div>

        {/* Right Side: Explanatory card */}
        <div className="ai-explanations-right">
          <div className="client-card ai-explanation-card-premium">
            <div className="card-glass-glow-header">
              <Cpu size={24} className="icon-glow text-cyan" />
              <h4> NLP Vector Indexing</h4>
            </div>

            <p className="card-desc">
              La recherche sémantique s'affranchit des correspondances strictes par mot-clé pour comprendre le sens profond de votre requête :
            </p>

            <div className="nlp-pipeline-info">
              <div className="nlp-info-block">
                <span className="info-icon">🧠</span>
                <div className="info-meta">
                  <h5>SentenceTransformer (BERT)</h5>
                  <p>Votre phrase est encodée en un vecteur dense à 768 dimensions représentant sa sémantique exacte.</p>
                </div>
              </div>

              <div className="nlp-info-block">
                <span className="info-icon">⚡</span>
                <div className="info-meta">
                  <h5>FAISS Vector Index</h5>
                  <p>Facebook AI Similarity Search compare le vecteur de votre recherche avec les vecteurs de nos produits en quelques millisecondes.</p>
                </div>
              </div>

              <div className="nlp-info-block">
                <span className="info-icon">📈</span>
                <div className="info-meta">
                  <h5>Distance Cosinus</h5>
                  <p>Les produits sont classés du plus proche (100% de similarité) au plus éloigné, capturant des synonymes complexes.</p>
                </div>
              </div>
            </div>

            <div className="pipeline-footer-badge">
              <Layers size={16} className="text-cyan" />
              <span>Indexation de 4000+ produits active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}