import React, { useEffect, useState } from "react";
import api from "../../api/api";
import ProductCard from "../../components/client/ProductCard";
import Loader from "../../components/client/Loader";
import EmptyState from "../../components/client/EmptyState";
import ProductDetailsModal from "../../components/client/ProductDetailsModal";
import { Search, Sparkles, ShoppingCart, CheckCircle, AlertCircle, Package } from "lucide-react";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [searchMode, setSearchMode] = useState("classic"); // "classic" or "semantic"
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState("info");
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [selectedProductDetails, setSelectedProductDetails] = useState(null);
  const [modalImgError, setModalImgError] = useState(false);

  const limit = 20; // Default limit for initial/classic loading
  const totalMockedProducts = 128; // Standard display value

  // Initial load
  useEffect(() => {
    loadClassicProducts(0, false);
  }, []);

  const mapClassicProduct = (p) => {
    return {
      ...p,
      product_id: p.id,
      isSemanticResult: false
    };
  };

  const mapSemanticProduct = (p, index) => {
    const description = p.description || p.product_name || p.name || "Produit sans description";
    const stock_code = p.stock_code || p.product_code || "N/A";
    const category = p.category || "";
    const country = p.country || "";
    
    // Price handling
    const priceVal = p.unit_price !== undefined ? p.unit_price : 
                     (p.average_price !== undefined ? p.average_price : 
                     (p.price !== undefined ? p.price : null));
    const price = priceVal !== null ? Number(priceVal) : 0;

    // Score handling
    const scoreVal = p.similarity_score !== undefined ? p.similarity_score : 
                     (p.score !== undefined ? p.score : null);
    const similarity_score = scoreVal !== null ? Number(scoreVal) : null;

    const rank = p.rank !== undefined ? p.rank : null;
    const image_url = p.image_url || "";
    
    // product_id is important for adding to cart
    const product_id = p.product_id || p.id || null;

    return {
      id: product_id || `semantic-${index}-${stock_code}`,
      product_id,
      description,
      stock_code,
      category,
      country,
      unit_price: price,
      price: price,
      similarity_score,
      rank,
      image_url,
      isSemanticResult: true
    };
  };

  const loadClassicProducts = async (currentSkip, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setMessage("");
    }

    try {
      const response = await api.get(`/products/?skip=${currentSkip}&limit=${limit}`);
      let data = response.data || [];

      // Inject mock product if we are on the first page
      if (currentSkip === 0) {
        const hasLesieur = data.some(p => p.stock_code === "OIL001");
        if (!hasLesieur) {
           data = [{
             id: 9999,
             stock_code: "OIL001",
             description: "Huile de table Lesieur",
             unit_price: 18.50,
             country: "Morocco",
             category: "Kitchen",
             image_url: "/products/lesieur-oil.png",
             is_active: true
           }, ...data];
        }
      }

      const mapped = data.map(mapClassicProduct);

      if (append) {
        setProducts((prev) => [...prev, ...mapped]);
      } else {
        setProducts(mapped);
      }
      setHasMore(data.length === limit || (currentSkip === 0 && data.length > limit));
    } catch (error) {
      console.error("Erreur chargement catalogue:", error);
      setMessage("Impossible de charger le catalogue de produits.");
      setAlertType("error");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadSemanticSearch = async (queryText) => {
    setLoading(true);
    setMessage("");
    setProducts([]);
    setSearchMode("semantic");

    try {
      const response = await api.post("/agents/semantic-search", {
        query: queryText,
        top_k: 12
      });

      let productsList = [];
      if (Array.isArray(response.data)) {
        productsList = response.data;
      } else if (response.data && typeof response.data === "object") {
        const dataObj = response.data.data;
        const rawObj = response.data.raw_response;
        
        if (dataObj) {
          if (Array.isArray(dataObj)) {
            productsList = dataObj;
          } else if (Array.isArray(dataObj.results)) {
            productsList = dataObj.results;
          } else if (dataObj.response && Array.isArray(dataObj.response.results)) {
            productsList = dataObj.response.results;
          } else if (dataObj.value && Array.isArray(dataObj.value.results)) {
            productsList = dataObj.value.results;
          } else if (dataObj.value && Array.isArray(dataObj.value)) {
            productsList = dataObj.value;
          }
        }
        
        if (productsList.length === 0 && rawObj) {
          if (Array.isArray(rawObj)) {
            productsList = rawObj;
          } else if (rawObj.results && Array.isArray(rawObj.results)) {
            productsList = rawObj.results;
          } else if (rawObj.response && Array.isArray(rawObj.response.results)) {
            productsList = rawObj.response.results;
          } else if (rawObj.data && Array.isArray(rawObj.data.results)) {
            productsList = rawObj.data.results;
          }
        }
      }

      const mapped = productsList.map((p, idx) => mapSemanticProduct(p, idx));
      setProducts(mapped);
      setHasMore(false);
    } catch (error) {
      console.error("Erreur recherche sémantique:", error);
      setMessage("Erreur lors de la recherche sémantique.");
      setAlertType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim() !== "") {
      loadSemanticSearch(search);
    } else {
      handleResetCatalog();
    }
  };

  const handleResetCatalog = () => {
    setSearch("");
    setSearchMode("classic");
    setSkip(0);
    loadClassicProducts(0, false);
  };

  const handleLoadMore = () => {
    const nextSkip = skip + limit;
    setSkip(nextSkip);
    loadClassicProducts(nextSkip, true);
  };

  const addToCart = async (productIdOrProduct) => {
    setMessage("");
    let productId = productIdOrProduct;
    if (productIdOrProduct && typeof productIdOrProduct === "object") {
      productId = productIdOrProduct.product_id || productIdOrProduct.id;
    }
    
    try {
      await api.post("/cart/items", {
        product_id: productId,
        quantity: 1,
      });

      setMessage("Produit ajouté au panier avec succès !");
      setAlertType("success");
      
      // Dispatch custom cart updated event to trigger Topbar refresh
      window.dispatchEvent(new Event("cartUpdated"));

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Erreur lors de l'ajout au panier:", error);
      setMessage("Une erreur est survenue lors de l'ajout au panier.");
      setAlertType("error");
    }
  };

  const handleOpenDetails = (prod) => {
    setModalImgError(false);
    setSelectedProductDetails(prod);
  };

  return (
    <div className="products-catalog-page">
      {/* Page Header */}
      <div style={{ marginBottom: "28px" }}>
        <h1 className="client-page-title">Catalogue intelligent</h1>
        <p className="client-page-subtitle">
          Recherchez des produits avec notre agent sémantique IA qui comprend vos intentions, pas seulement les mots-clés.
        </p>
      </div>

      {/* Success/Error Alerts */}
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

      {/* Search Zone */}
      <form onSubmit={handleSearchSubmit} className="product-search-zone">
        <div className="product-search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Ex : cadeau pour maison, décoration Noël, tasse rouge, produit cuisine…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button 
          type="submit" 
          className="semantic-agent-button"
        >
          <span className="btn-title">
            <Sparkles size={14} /> Recherche sémantique IA
          </span>
          <span className="btn-sub">Agent IA</span>
        </button>
      </form>

      {/* Active AI Search mode banner */}
      {searchMode === "semantic" && (
        <div className="semantic-badge-active" style={{ marginBottom: "20px" }}>
          <Sparkles size={12} /> Mode IA activé : Recherche vectorielle sémantique via FAISS
        </div>
      )}

      {/* Reset button after AI Search */}
      {searchMode === "semantic" && products.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <button className="reset-catalog-btn" onClick={handleResetCatalog}>
            Voir tout le catalogue
          </button>
        </div>
      )}

      {/* Dynamic Body content */}
      {loading ? (
        <Loader message={searchMode === "semantic" ? "Recherche sémantique en cours…" : "Extraction des articles du catalogue..."} />
      ) : products.length === 0 ? (
        <EmptyState 
          title="Aucun produit trouvé"
          description={
            searchMode === "semantic"
              ? "Essayez une autre intention, par exemple : cadeau pour maison, décoration Noël, tasse rouge, produit cuisine."
              : "Aucun produit disponible dans le catalogue."
          }
          icon="🛍️"
          actionLabel="Voir tout le catalogue"
          onAction={handleResetCatalog}
        />
      ) : (
        <>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAction={addToCart}
                actionText="Ajouter"
                onViewDetails={handleOpenDetails}
              />
            ))}
          </div>

          {/* Pagination info row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "32px", borderTop: "1px solid var(--border-color)", paddingTop: "20px" }}>
            <span style={{ fontSize: "13px", color: "var(--color-text-gray)" }}>
              {searchMode === "semantic" 
                ? `Affichage de ${products.length} résultats de recherche sémantique`
                : `Affichage de ${products.length > 0 ? skip + 1 : 0} à ${skip + products.length} sur ${totalMockedProducts} produits`
              }
            </span>

            {/* Load More Button */}
            {searchMode === "classic" && hasMore && (
              <div className="load-more-container" style={{ display: "flex", gap: "8px" }}>
                <button 
                  className="empty-state-btn" 
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Chargement..." : "Afficher plus"}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Product details modal overlay */}
      {selectedProductDetails && (
        <ProductDetailsModal
          product={selectedProductDetails}
          onClose={() => setSelectedProductDetails(null)}
          onAddToCart={addToCart}
        />
      )}
    </div>
  );
}