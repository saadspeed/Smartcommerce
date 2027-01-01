import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import api from "../../api/api";
import { 
  ShoppingBag, Search, Bell, Heart, Star, ShieldCheck, 
  TrendingUp, Users, Cpu, Layers, Activity, X, Trash2, 
  ArrowRight, Sparkles, MessageSquare, ShoppingCart
} from "lucide-react";
import { getProductImageUrl } from "../../utils/productUtils";

export default function LandingPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [localCart, setLocalCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Load popular products from FastAPI backend
  useEffect(() => {
    const fetchPopularProducts = async () => {
      try {
        const response = await api.get("/products/?skip=0&limit=8");
        if (response.data && Array.isArray(response.data)) {
          setProducts(response.data);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des produits populaires:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPopularProducts();
  }, []);

  // Add product to local sliding cart drawer
  const handleAddToLocalCart = (product) => {
    setLocalCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map((item) => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        return [...prevCart, { product, quantity: 1 }];
      }
    });
    setCartOpen(true);
  };

  // Remove product from local sliding cart drawer
  const handleRemoveFromLocalCart = (productId) => {
    setLocalCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Redirect client or admin to space or login
  const handleExploreRedirect = () => {
    if (!user) {
      navigate("/login");
    } else if (user.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/products");
    }
  };

  const handleProductDetailsRedirect = () => {
    if (!user) {
      navigate("/login");
    } else if (user.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/products");
    }
  };

  // Fictional categories
  const categories = [
    { name: "Home & Living", icon: "🏠", desc: "Design moderne et accessoires", count: "1,200+ articles" },
    { name: "Gifts", icon: "🎁", desc: "Idées originales et coffrets", count: "850+ articles" },
    { name: "Kitchen", icon: "🍳", desc: "Ustensiles et robots intelligents", count: "920+ articles" },
    { name: "Decoration", icon: "✨", desc: "Objets d'art et luminaires", count: "1,100+ articles" },
    { name: "Office", icon: "💼", desc: "Fournitures et ergonomie bureau", count: "640+ articles" },
    { name: "Premium Deals", icon: "🔥", desc: "Sélection exclusive IA", count: "250+ articles" },
  ];

  // AI agents/features
  const aiFeatures = [
    { 
      title: "Recommandations ALS + XGBoost", 
      desc: "Algorithme hybride prédisant vos préférences d'achat avec une précision inégalée.", 
      tag: "Agent Recommender", 
      icon: <Sparkles className="icon-purple" size={24} /> 
    },
    { 
      title: "Recherche Sémantique NLP", 
      desc: "Recherchez vos produits par concept ou description floue grâce à SentenceTransformer + FAISS.", 
      tag: "Agent Search", 
      icon: <Search className="icon-blue" size={24} /> 
    },
    { 
      title: "Détection de Fraude en Temps Réel", 
      desc: "Analyse instantanée des risques de transaction via notre Fraud Detection Agent.", 
      tag: "Agent Fraud", 
      icon: <ShieldCheck className="icon-orange" size={24} /> 
    },
    { 
      title: "Business Intelligence Interactive", 
      desc: "Visualisez les KPIs, tendances de vente et rapports prédictifs automatisés.", 
      tag: "Agent SmartBI", 
      icon: <TrendingUp className="icon-green" size={24} /> 
    },
    { 
      title: "Prédiction du Churn Client", 
      desc: "Identifiez les clients à risque et déclenchez des campagnes de fidélisation intelligentes.", 
      tag: "Agent Churn", 
      icon: <Users className="icon-blue" size={24} /> 
    },
  ];

  // Testimonials
  const testimonials = [
    {
      name: "Sophie Laurent",
      role: "Responsable E-commerce • DesignMode",
      comment: "L'intégration de SmartCommerce AI a boosté notre taux de conversion de 24%. La recherche sémantique comprend enfin le langage naturel de nos clients.",
      rating: 5,
    },
    {
      name: "Thomas Dubois",
      role: "Analyste Business • FinTech Retail",
      comment: "Le module de détection de fraude a réduit nos impayés de 95% sans impacter la fluidité du checkout. Un outil indispensable pour scaler.",
      rating: 5,
    },
    {
      name: "Karim Benchérif",
      role: "Client Premium",
      comment: "L'expérience d'achat est bluffante. Les recommandations sont extrêmement précises, bien plus pertinentes que sur les sites classiques.",
      rating: 4,
    },
  ];

  return (
    <div className="public-page">
      {/* 1. Header Public Fixe */}
      <header className="public-header">
        <div className="client-navbar-inner">
          <div className="public-logo" onClick={() => navigate("/")} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img src="/Logo.png" alt="SmartCommerce Logo" style={{ height: '36px', width: 'auto', objectFit: 'contain', borderRadius: '6px' }} />
            <span className="logo-text-ai">SmartCommerce <span className="ai-accent">AI</span></span>
          </div>

          <div className="smart-search-container">
            <Search size={18} className="search-icon-decor" />
            <input 
              type="text" 
              placeholder="Rechercher des produits..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleExploreRedirect();
                }
              }}
              className="smart-search"
            />
          </div>

          <nav className="public-nav-links">
            <a href="#accueil">Accueil</a>
            <a href="#produits">Produits</a>
            <a href="#ia">Fonctionnalités IA</a>
            <a href="#avantages">Avantages</a>
          </nav>

          <div className="public-header-actions">
            <button className="icon-action-btn" onClick={() => setNotificationsOpen(!notificationsOpen)} title="Notifications">
              <Bell size={20} />
              <span className="action-badge">2</span>
            </button>
            <button className="icon-action-btn" onClick={() => setCartOpen(true)} title="Mon panier local">
              <ShoppingBag size={20} />
              {localCart.length > 0 && <span className="action-badge bg-blue">{localCart.reduce((sum, item) => sum + item.quantity, 0)}</span>}
            </button>

            <div className="auth-action-divider"></div>

            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.3rem 0.8rem",
                  borderRadius: "50px",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)"
                }}>
                  <div style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #4F35FF, #2563EB)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "0.8rem"
                  }}>
                    {(user.username || user.email || "U").charAt(0).toUpperCase()}
                  </div>
                  <span style={{ color: "white", fontSize: "0.9rem", fontWeight: "500" }}>
                    {user.username || user.email}
                  </span>
                </div>
                {user.role === "admin" ? (
                  <button className="smart-button sm-btn" onClick={() => navigate("/admin/dashboard")}>
                    Dashboard Admin
                  </button>
                ) : (
                  <button className="smart-button sm-btn" onClick={() => navigate("/products")}>
                    Espace Client
                  </button>
                )}
                <button 
                  className="outline-button sm-btn" 
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  style={{ borderColor: "rgba(239, 68, 68, 0.5)", color: "#FCA5A5" }}
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="outline-button" style={{ textDecoration: "none" }}>Connexion</Link>
                <Link to="/register" className="smart-button" style={{ textDecoration: "none" }}>Créer compte</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="accueil" className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} /> Plateforme E-Commerce Augmentée
          </div>
          <h1 className="hero-title">
            SmartCommerce AI : l'e-commerce intelligent propulsé par la <span className="blue-gradient-text">Data</span> et l'<span className="purple-gradient-text">IA</span>
          </h1>
          <p className="hero-subtitle">
            Découvrez des produits, profitez de recommandations personnalisées, sécurisez vos paiements et pilotez votre activité avec des agents intelligents.
          </p>
          <div className="hero-actions">
            <button className="smart-button hero-btn" onClick={handleExploreRedirect}>
              Explorer les produits <ArrowRight size={18} />
            </button>
            {!user && (
              <button className="outline-button hero-btn" onClick={() => navigate("/login")}>
                Se connecter
              </button>
            )}
          </div>
        </div>

        {/* Hero Illustration interactive Glassmorphism */}
        <div className="hero-visual">
          <div className="ai-glass-card main-card-glow">
            <div className="card-glass-header">
              <div className="header-dot red"></div>
              <div className="header-dot yellow"></div>
              <div className="header-dot green"></div>
              <span className="glass-header-title">SmartCommerce Multi-Agents</span>
            </div>
            
            <div className="glass-card-body">
              <div className="agent-status-item">
                <div className="agent-indicator pulse-green"></div>
                <div className="agent-info">
                  <div className="agent-name">ALS + XGBoost Recommender</div>
                  <div className="agent-action">Scoring hybride actif...</div>
                </div>
                <span className="agent-badge-pill purple">Recommandation</span>
              </div>

              <div className="agent-status-item">
                <div className="agent-indicator pulse-cyan"></div>
                <div className="agent-info">
                  <div className="agent-name">NLP Semantic Search Agent</div>
                  <div className="agent-action">FAISS Index & embeddings chargés</div>
                </div>
                <span className="agent-badge-pill blue">NLP Search</span>
              </div>

              <div className="agent-status-item">
                <div className="agent-indicator pulse-purple"></div>
                <div className="agent-info">
                  <div className="agent-name">Fraud Shield Agent</div>
                  <div className="agent-action">Analyse comportementale en cours...</div>
                </div>
                <span className="agent-badge-pill orange">Sécurité</span>
              </div>

              <div className="agent-status-item">
                <div className="agent-indicator pulse-green"></div>
                <div className="agent-info">
                  <div className="agent-name">SmartBI & Predictive Analytics</div>
                  <div className="agent-action">Rapports Churn & BI générés</div>
                </div>
                <span className="agent-badge-pill green">Analytics</span>
              </div>
            </div>
          </div>

          {/* Floating cards */}
          <div className="floating-card fl-1 animate-float-delay-1">
            <div className="fl-card-icon"><Activity size={18} /></div>
            <div>
              <div className="fl-card-title">Fraud Risk</div>
              <div className="fl-card-val text-green">0.02 (Low Risk)</div>
            </div>
          </div>

          <div className="floating-card fl-2 animate-float-delay-2">
            <div className="fl-card-icon purple"><Sparkles size={18} /></div>
            <div>
              <div className="fl-card-title">XGBoost Match</div>
              <div className="fl-card-val text-purple">98.4% Accuracy</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Section Catégories */}
      <section className="categories-section">
        <div className="section-title-wrap">
          <h2 className="section-main-title">Explorez par Catégorie</h2>
          <p className="section-sub-title">Une navigation optimisée pour découvrir nos meilleures pièces</p>
        </div>
        <div className="category-grid">
          {categories.map((cat, idx) => (
            <div key={idx} className="category-card" onClick={handleExploreRedirect}>
              <span className="category-icon">{cat.icon}</span>
              <h3 className="category-title">{cat.name}</h3>
              <p className="category-desc">{cat.desc}</p>
              <div className="category-footer">
                <span className="category-count">{cat.count}</span>
                <span className="category-arrow"><ArrowRight size={14} /></span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Section Produits Populaires */}
      <section id="produits" className="popular-products-section">
        <div className="section-title-wrap">
          <h2 className="section-main-title">Sélection Populaires</h2>
          <p className="section-sub-title">Produits recommandés et mis en avant par notre algorithme Smart Pick</p>
        </div>

        {loading ? (
          <div className="popular-products-loader">
            <div className="spinner-glow"></div>
            <p>Chargement des produits populaires...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="client-empty-state">
            <div className="client-empty-state-icon">
              <ShoppingBag size={32} />
            </div>
            <h3>Aucun produit disponible</h3>
            <p>Le catalogue est actuellement vide ou hors ligne. Veuillez réessayer ultérieurement.</p>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => {
              const price = typeof product.unit_price === "number" ? product.unit_price : 0;
              return (
                <div key={product.id} className="premium-product-card">
                  <div className="product-image-container">
                    <span className="product-premium-badge">AI Pick</span>
                    <img 
                      src={getProductImageUrl(product)} 
                      alt={product.description} 
                      className="product-image" 
                      style={{ objectFit: "contain", height: "180px", background: "#f8fafc", padding: "12px" }}
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"; }}
                    />
                    <div className="discount-tag">Smart Deal</div>
                  </div>
                  <div className="product-info-wrap">
                    <h3 className="product-title" title={product.description}>
                      {product.description}
                    </h3>
                    <div className="product-meta">
                      <span className="product-category">{product.category || "Général"}</span>
                      <span className="product-country">📍 {product.country || "Intl."}</span>
                    </div>
                    <div className="product-rating">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className={i < 4 ? "star-active" : "star-inactive"} />
                      ))}
                      <span className="rating-text">4.5 • Code: {product.stock_code}</span>
                    </div>
                    <div className="product-footer">
                      <span className="product-price">{price.toFixed(2)} €</span>
                      <div className="product-actions-btn">
                        <button className="outline-button sm-btn" onClick={handleProductDetailsRedirect}>
                          Voir
                        </button>
                        <button className="smart-button sm-btn font-size-12" onClick={() => handleAddToLocalCart(product)}>
                          + Panier
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Section Fonctionnalités IA */}
      <section id="ia" className="ai-features-section">
        <div className="section-title-wrap text-center">
          <div className="hero-badge inline-center">
            <Cpu size={14} /> Innovation Technologique
          </div>
          <h2 className="section-main-title text-white">Une plateforme e-commerce augmentée par l'IA</h2>
          <p className="section-sub-title text-gray-400">Cinq agents spécialisés collaborent pour enrichir l'expérience client et simplifier l'analyse admin.</p>
        </div>

        <div className="ai-features">
          {aiFeatures.map((feat, idx) => (
            <div key={idx} className="feature-card">
              <div className="feature-icon-box">{feat.icon}</div>
              <span className="feature-tag">{feat.tag}</span>
              <h3 className="feature-title">{feat.title}</h3>
              <p className="feature-desc">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Section Statistiques */}
      <section className="stats-section">
        <div className="stat-card">
          <div className="stat-number">4,500+</div>
          <div className="stat-label">Produits Référencés</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">5,800+</div>
          <div className="stat-label">Clients Actifs</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">5</div>
          <div className="stat-label">Agents Autonomes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">24/7</div>
          <div className="stat-label">Analyse BI Active</div>
        </div>
      </section>

      {/* 7. Section Avantages */}
      <section id="avantages" className="advantages-section">
        <div className="section-title-wrap">
          <h2 className="section-main-title">Pourquoi SmartCommerce AI ?</h2>
          <p className="section-sub-title">Une architecture cloud moderne taillée pour la performance et l'intelligence collective</p>
        </div>
        
        <div className="advantages-grid">
          {[
            { title: "Expérience client personnalisée", icon: <Sparkles size={20} />, text: "Les recommandations s'adaptent dynamiquement à chaque interaction client." },
            { title: "Paiement ultra-sécurisé", icon: <ShieldCheck size={20} />, text: "Détection proactive des fraudes et blocage instantané des comportements suspects." },
            { title: "Catalogue intelligent", icon: <Layers size={20} />, text: "Indexation vectorielle pour des résultats de recherche pertinents sans filtres complexes." },
            { title: "Analyse décisionnelle admin", icon: <TrendingUp size={20} />, text: "Des rapports SmartBI générés automatiquement pour comprendre vos forces de vente." },
            { title: "Plateforme hautement scalable", icon: <Cpu size={20} />, text: "Des performances garanties sous de grosses charges grâce à notre backend FastAPI." },
            { title: "Design 100% Responsive", icon: <Activity size={20} />, text: "Profitez de l'intégralité des modules sur n'importe quel écran, mobile ou desktop." },
          ].map((adv, idx) => (
            <div key={idx} className="advantage-item">
              <div className="advantage-icon">{adv.icon}</div>
              <div>
                <h4 className="advantage-title">{adv.title}</h4>
                <p className="advantage-text">{adv.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Section Témoignages */}
      <section className="testimonials-section">
        <div className="section-title-wrap text-center">
          <h2 className="section-main-title">Ils nous font confiance</h2>
          <p className="section-sub-title">Découvrez les retours d'expérience de nos partenaires et clients</p>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((test, idx) => (
            <div key={idx} className="testimonial-card">
              <div className="testimonial-rating">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={i < test.rating ? "star-active" : "star-inactive"} />
                ))}
              </div>
              <p className="testimonial-comment">"{test.comment}"</p>
              <div className="testimonial-user">
                <div className="testimonial-avatar-placeholder">
                  {test.name.charAt(0)}
                </div>
                <div>
                  <h5 className="testimonial-name">{test.name}</h5>
                  <span className="testimonial-role">{test.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Panier Latéral Visuel (Drawer) */}
      <div className={`cart-drawer ${cartOpen ? "open" : ""}`}>
        <div className="drawer-header">
          <div className="drawer-title-wrap">
            <ShoppingCart size={20} className="text-blue" />
            <h3 className="drawer-title">Mon Panier Local</h3>
          </div>
          <button className="close-drawer-btn" onClick={() => setCartOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          {localCart.length === 0 ? (
            <div className="drawer-empty-state">
              <ShoppingBag size={48} className="empty-state-icon-decor" />
              <h4>Votre panier local est vide</h4>
              <p>Ajoutez des produits pour tester le flux de commande.</p>
              <button className="smart-button sm-btn" onClick={() => setCartOpen(false)}>
                Continuer mes achats
              </button>
            </div>
          ) : (
            <div className="drawer-cart-list">
              {localCart.map((item) => (
                <div key={item.product.id} className="drawer-cart-item">
                  <div className="drawer-item-img">
                    <img 
                      src={getProductImageUrl(item.product)} 
                      alt={item.product.description} 
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"; }}
                    />
                  </div>
                  <div className="drawer-item-details">
                    <h5 className="drawer-item-title">{item.product.description}</h5>
                    <div className="drawer-item-meta">
                      Quantité: {item.quantity} • {item.product.unit_price.toFixed(2)} €
                    </div>
                  </div>
                  <button className="drawer-item-delete" onClick={() => handleRemoveFromLocalCart(item.product.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {localCart.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-total-wrap">
              <span>Total Estimé</span>
              <span className="drawer-total-price">
                {localCart.reduce((sum, item) => sum + (item.product.unit_price * item.quantity), 0).toFixed(2)} €
              </span>
            </div>
            <p className="drawer-footer-note">Connectez-vous à votre espace client pour valider définitivement vos commandes.</p>
            <button className="smart-button w-full" onClick={() => {
              setCartOpen(false);
              navigate("/login");
            }}>
              Finaliser ma commande <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Fictional notifications panel */}
      {notificationsOpen && (
        <div className="notifications-popup-pane">
          <div className="popup-pane-header">
            <h4>Alertes IA</h4>
            <button onClick={() => setNotificationsOpen(false)}><X size={16} /></button>
          </div>
          <div className="popup-pane-list">
            <div className="popup-pane-item">
              <span className="badge-dot dot-purple"></span>
              <div>
                <p>Nouveau modèle ALS déployé</p>
                <span>Il y a 2 heures</span>
              </div>
            </div>
            <div className="popup-pane-item">
              <span className="badge-dot dot-green"></span>
              <div>
                <p>Paiements sécurisés par FraudAgent v2</p>
                <span>Hier</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Backdrops */}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}></div>}
      {notificationsOpen && <div className="drawer-backdrop" onClick={() => setNotificationsOpen(false)}></div>}

      {/* 10. Footer Complet */}
      <footer className="footer-premium">
        <div className="footer-columns">
          <div className="footer-brand-col">
            <div className="public-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img src="/Logo.png" alt="SmartCommerce Logo" style={{ height: '36px', width: 'auto', objectFit: 'contain', borderRadius: '6px' }} />
              <span className="logo-text-ai text-white">SmartCommerce <span className="ai-accent">AI</span></span>
            </div>
            <p className="footer-brand-desc">
              Une plateforme e-commerce de nouvelle génération intégrant des agents d'intelligence artificielle multi-collaboratifs pour optimiser les performances de vente, la sécurité des transactions et la recherche de catalogue.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-icon">𝕏</a>
              <a href="#" className="social-icon">in</a>
              <a href="#" className="social-icon">git</a>
            </div>
          </div>

          <div className="footer-nav-col">
            <h5 className="footer-col-title">Navigation</h5>
            <ul className="footer-links-list">
              <li><a href="#accueil">Accueil</a></li>
              <li><a href="#produits">Explorer les produits</a></li>
              <li><a href="#ia">Agents Autonomes</a></li>
              <li><a href="#avantages">Avantages IA</a></li>
              <li><Link to="/login">Espace Authentification</Link></li>
            </ul>
          </div>

          <div className="footer-nav-col">
            <h5 className="footer-col-title">Technologies</h5>
            <ul className="footer-tech-list">
              <li>🧠 PyTorch & XGBoost</li>
              <li>⚡ FastAPI Backend</li>
              <li>💻 React & CSS Grid</li>
              <li>📂 PostgreSQL</li>
              <li>🤖 Multi-Agent Framework</li>
              <li>🔍 FAISS Vector Store</li>
            </ul>
          </div>

          <div className="footer-nav-col">
            <h5 className="footer-col-title">Support & Contact</h5>
            <p className="footer-support-text">Une question sur nos services intelligents ?</p>
            <a href="mailto:support@smartcommerce.ai" className="footer-email-link">
              <MessageSquare size={16} /> support@smartcommerce.ai
            </a>
            <div className="footer-uptime-badge">
              <span className="uptime-dot"></span> Serveurs 100% opérationnels
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 SmartCommerce AI. Conçu avec excellence pour les e-commerçants visionnaires.</p>
          <div className="footer-legal-links">
            <a href="#">Confidentialité</a>
            <a href="#">Conditions d'utilisation</a>
            <a href="#">Mentions Légales</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
