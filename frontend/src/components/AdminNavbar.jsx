import React, { useContext } from 'react';
import { Link, useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar" style={{ backgroundColor: '#0f172a' }}>
      <Link to="/admin/dashboard" className="navbar-brand">
        <img src="/Logo.png" alt="Logo" style={{ width: 28, height: 28, marginRight: 8, objectFit: 'contain', borderRadius: '4px' }} />
        Admin Portal
      </Link>

      <div className="navbar-links">
        <NavLink to="/admin/dashboard" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
          Dashboard
        </NavLink>
        <NavLink to="/admin/customers" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
          Customers
        </NavLink>
        <NavLink to="/admin/products" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
          Products
        </NavLink>
        <NavLink to="/admin/orders" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
          Orders
        </NavLink>
        <NavLink to="/admin/fraud-alerts" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
          Fraud Alerts
        </NavLink>
        <NavLink to="/admin/smartbi" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
          SmartBI
        </NavLink>
      </div>

      <div className="navbar-right">
        <div className="navbar-user">
          <span>{user?.name || 'Admin User'}</span>
          <span className="role" style={{ color: '#60a5fa' }}>Administrator</span>
        </div>
        <button className="navbar-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default AdminNavbar;
