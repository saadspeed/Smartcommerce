import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const AdminSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-header">
        <img
          src="/Logo.png"
          alt="Logo"
          style={{
            height: "32px",
            width: "auto",
            objectFit: "contain",
            borderRadius: "6px"
          }}
        />

        <div className="logo-text">
          SmartCommerce <span>Admin</span>
        </div>
      </div>

      <div className="sidebar-nav">
        <span className="nav-section-title">Main Menu</span>

        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">📊</span> Dashboard
        </NavLink>

        <NavLink
          to="/admin/orders"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">📦</span> Orders
        </NavLink>

        <NavLink
          to="/admin/products"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">🛍️</span> Products
        </NavLink>

        <NavLink
          to="/admin/customers"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">👥</span> Customers
        </NavLink>

        <NavLink
          to="/admin/events"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">📋</span> Event Logs
        </NavLink>

        <NavLink
          to="/admin/kafka-monitoring"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">📡</span> Kafka Monitoring
        </NavLink>

        <NavLink
          to="/admin/pipeline"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">⚙️</span> Analytics Pipeline
        </NavLink>

        <NavLink
          to="/admin/ml-training-data"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">🧬</span> ML Training Data
        </NavLink>

        <span className="nav-section-title" style={{ marginTop: "24px" }}>
          AI Agents
        </span>

        <NavLink
          to="/admin/smartbi"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">🧠</span> SmartBI
        </NavLink>

        <NavLink
          to="/admin/fraud-alerts"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">🚨</span> Fraud Alerts
        </NavLink>

        <NavLink
          to="/admin/churn"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">📉</span> Churn Predict
        </NavLink>

        <NavLink
          to="/admin/fraud-analysis"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="icon">🛡️</span> Fraud Analysis
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <div className="user-profile-mini">
          <div className="avatar">
            {user?.username?.charAt(0)?.toUpperCase() ||
              user?.name?.charAt(0)?.toUpperCase() ||
              "A"}
          </div>

          <div className="user-info">
            <span className="name">
              {user?.username || user?.name || "Administrator"}
            </span>
            <span className="role">Super Admin</span>
          </div>
        </div>

        <button className="sidebar-logout-btn" onClick={handleLogout}>
          <span className="icon">🚪</span> Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;