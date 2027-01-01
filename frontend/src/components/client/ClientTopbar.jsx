import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import api from "../../api/api";
import { 
  Menu, Bell, ShoppingCart, Home, Sparkles, ChevronDown, X 
} from "lucide-react";

export default function ClientTopbar({ onToggleMobileSidebar }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch cart to get item count dynamically
  const fetchCartCount = async () => {
    try {
      const response = await api.get("/cart/");
      if (response.data && Array.isArray(response.data.items)) {
        setCartCount(response.data.items.length);
      } else if (response.data && response.data.total_items !== undefined) {
        setCartCount(response.data.total_items);
      }
    } catch (error) {
      // Quietly handle fetch cart errors, default count to 0
      setCartCount(0);
    }
  };

  useEffect(() => {
    fetchCartCount();
    // Refresh count on custom event (e.g. adding item)
    window.addEventListener("cartUpdated", fetchCartCount);
    return () => {
      window.removeEventListener("cartUpdated", fetchCartCount);
    };
  }, []);

  const username = user?.username || "Client";
  const initials = username.charAt(0).toUpperCase();

  const notifications = [
    { text: "Votre paiement de 45.99 € a été validé par FraudAgent.", time: "10m" },
    { text: "Nouvelles recommandations IA disponibles pour vous !", time: "1h" },
  ];

  return (
    <header className="client-topbar">
      {/* Left: Mobile hamburger menu & Welcome info */}
      <div className="client-topbar-left">
        <button 
          className="mobile-sidebar-toggle-btn" 
          onClick={onToggleMobileSidebar}
          aria-label="Ouvrir le menu"
        >
          <Menu size={22} />
        </button>

        <div className="client-welcome-msg">
          <span className="greeting">Bonjour, <strong className="user-highlight">{username}</strong></span>
          <span className="premium-pill">
            <Sparkles size={12} /> Premium
          </span>
        </div>
      </div>

      {/* Right: Actions icons */}
      <div className="client-topbar-right">
        {/* Return to public site */}
        <Link to="/" className="topbar-action-icon-btn" title="Retour à l'accueil public">
          <Home size={20} />
        </Link>

        {/* Shopping Cart button */}
        <Link to="/cart" className="topbar-action-icon-btn cart-btn-badge" title="Voir mon panier">
          <ShoppingCart size={20} />
          {cartCount > 0 && <span className="cart-badge-count">{cartCount}</span>}
        </Link>

        {/* Notification bell */}
        <div className="notification-dropdown-wrapper">
          <button 
            className="topbar-action-icon-btn" 
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            <Bell size={20} />
            <span className="notification-badge-count">{notifications.length}</span>
          </button>

          {showNotifications && (
            <div className="topbar-notification-menu">
              <div className="menu-header">
                <h5>Notifications</h5>
                <button onClick={() => setShowNotifications(false)}>
                  <X size={14} />
                </button>
              </div>
              <div className="menu-list">
                {notifications.map((notif, index) => (
                  <div key={index} className="notification-item">
                    <span className="pulse-dot-decor"></span>
                    <div className="notification-text">
                      <p>{notif.text}</p>
                      <span className="notification-time">{notif.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User avatar */}
        <div className="topbar-user-avatar" onClick={() => navigate("/client/profile")}>
          <div className="avatar-circle">
            {initials}
            <span className="online-indicator-dot"></span>
          </div>
          <ChevronDown size={16} style={{ marginLeft: "4px", color: "var(--color-text-gray)" }} />
        </div>
      </div>
    </header>
  );
}

