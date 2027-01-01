import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import api from "../../api/api";
import { 
  LayoutDashboard, ShoppingBag, ShoppingCart, Package, 
  CreditCard, Sparkles, User, LogOut, ChevronLeft 
} from "lucide-react";

export default function ClientSidebar({ isMobileOpen, setIsMobileOpen }) {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = async () => {
    try {
      const response = await api.get("/cart/");
      if (response.data && Array.isArray(response.data.items)) {
        setCartCount(response.data.items.length);
      } else if (response.data && response.data.total_items !== undefined) {
        setCartCount(response.data.total_items);
      }
    } catch (error) {
      setCartCount(0);
    }
  };

  useEffect(() => {
    fetchCartCount();
    window.addEventListener("cartUpdated", fetchCartCount);
    return () => {
      window.removeEventListener("cartUpdated", fetchCartCount);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { label: "Dashboard", to: "/client/profile", icon: <LayoutDashboard size={18} /> },
    { label: "Produits", to: "/products", icon: <ShoppingBag size={18} /> },
    { label: "Panier", to: "/cart", icon: <ShoppingCart size={18} />, badge: cartCount > 0 ? cartCount : null },
    { label: "Commandes", to: "/orders", icon: <Package size={18} /> },
    { label: "Paiements", to: "/payments", icon: <CreditCard size={18} /> },
  ];

  const iaItems = [
    { label: "Recommandations IA", to: "/client/recommendations", icon: <Sparkles size={18} /> },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="client-sidebar-backdrop" 
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className="client-sidebar">
        {/* Sidebar Header */}
        <div className="client-sidebar-logo">
          <img 
            src="/Logo.png"
            alt="Logo" 
            style={{ height: '36px', width: 'auto', objectFit: 'contain', borderRadius: '6px' }}
          />
          <div className="logo-text-wrap">
            <span className="brand-name">SmartCommerce AI</span>
            <span className="brand-badge">Client Portal</span>
          </div>
          <button 
            className="mobile-close-sidebar-btn" 
            onClick={() => setIsMobileOpen(false)}
          >
            <ChevronLeft size={20} />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="client-sidebar-menu">
          <div className="menu-group">
            <span className="menu-group-title">Espace Client</span>
            {menuItems.map((item, index) => (
              <Link
                key={index}
                to={item.to}
                onClick={() => setIsMobileOpen(false)}
                className={`client-sidebar-link ${isActive(item.to) ? "client-sidebar-link-active" : ""}`}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span className="link-icon">{item.icon}</span>
                  <span className="link-label">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge !== null && (
                  <span className="sidebar-link-badge">{item.badge}</span>
                )}
              </Link>
            ))}
          </div>

          <div className="menu-group">
            <span className="menu-group-title">Intelligence Artificielle</span>
            {iaItems.map((item, index) => (
              <Link
                key={index}
                to={item.to}
                onClick={() => setIsMobileOpen(false)}
                className={`client-sidebar-link ${isActive(item.to) ? "client-sidebar-link-active" : ""}`}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span className="link-icon text-purple">{item.icon}</span>
                  <span className="link-label">{item.label}</span>
                </span>
              </Link>
            ))}
          </div>


        </nav>

        {/* Sidebar Footer */}
        <div className="client-sidebar-footer">
          <button className="client-sidebar-logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
}

