/* ============================================================
   Navbar - Barre de navigation premium
   Description: Navigation dynamique avec effets, animations et glow
   ============================================================ */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState('');

  // Détecter le scroll pour changer le style de la navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Mettre à jour le lien actif
  useEffect(() => {
    setActiveLink(location.pathname);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  // ===== LIENS CLIENT AVEC ICÔNES =====
  const clientLinks = [
    { path: '/products', label: 'Produits', icon: '🛍️', color: '#6366F1' },
    { path: '/client/recommendations', label: 'Recommandations IA', icon: '🤖', color: '#8B5CF6' },
    { path: '/client/semantic-search', label: 'Recherche IA', icon: '🔍', color: '#06B6D4' },
    { path: '/cart', label: 'Panier', icon: '🛒', color: '#F59E0B' },
    { path: '/orders', label: 'Commandes', icon: '📦', color: '#10B981' },
    { path: '/payments', label: 'Paiements', icon: '💳', color: '#EC4899' },
  ];

  // ===== LIENS ADMIN AVEC ICÔNES =====
  const adminLinks = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊', color: '#6366F1' },
    { path: '/admin/customers', label: 'Clients', icon: '👥', color: '#8B5CF6' },
    { path: '/admin/products', label: 'Produits', icon: '📦', color: '#F59E0B' },
    { path: '/admin/orders', label: 'Commandes', icon: '📋', color: '#10B981' },
    { path: '/admin/payments', label: 'Paiements', icon: '💳', color: '#EC4899' },
    { path: '/admin/fraud-alerts', label: 'Alertes Fraude', icon: '🚨', color: '#EF4444' },
    { path: '/admin/smartbi', label: 'SmartBI', icon: '📊', color: '#06B6D4' },
    { path: '/admin/churn', label: 'Churn', icon: '📉', color: '#F59E0B' },
    { path: '/admin/fraud-analysis', label: 'Fraud Agent', icon: '🛡️', color: '#8B5CF6' },
  ];

  const isAdmin = user?.role === 'admin';
  const links = isAdmin ? adminLinks : clientLinks;
  const displayName = user?.email || user?.username || 'Compte';
  const userInitial = displayName.charAt(0).toUpperCase();

  // Vérifier si un lien est actif
  const isActive = (path) => {
    if (path === '/products' && activeLink === '/products') return true;
    if (path !== '/products' && activeLink.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      {/* ===== STYLES CSS INTEGRÉS ===== */}
      <style>{`
        @keyframes glowPulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .nav-link {
          position: relative;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .nav-link::before {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 50%;
          width: 0;
          height: 2.5px;
          background: var(--color-primary-gradient);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          transform: translateX(-50%);
          border-radius: 2px;
        }
        .nav-link:hover::before,
        .nav-link.active::before {
          width: 70%;
        }
        .nav-link .glow-dot {
          display: inline-block;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          margin-right: 6px;
          transition: all 0.3s ease;
          animation: glowPulse 2s ease-in-out infinite;
        }
        .nav-link:hover .glow-dot {
          transform: scale(1.3);
        }
        .user-avatar {
          transition: all 0.3s ease;
          position: relative;
        }
        .user-avatar::after {
          content: '';
          position: absolute;
          inset: -3px;
          border-radius: 50%;
          background: var(--color-primary-gradient);
          opacity: 0;
          transition: all 0.3s ease;
          z-index: -1;
        }
        .user-avatar:hover::after {
          opacity: 1;
          transform: scale(1.1);
        }
        .user-avatar .status-dot {
          position: absolute;
          bottom: -2px;
          right: -2px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 2px solid #0F172A;
          animation: glowPulse 2s ease-in-out infinite;
        }
        .logo-glow {
          animation: glowPulse 3s ease-in-out infinite;
        }
        .mobile-menu-item {
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .mobile-menu-item::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent);
          transform: translateX(-100%);
          transition: transform 0.5s ease;
        }
        .mobile-menu-item:hover::after {
          transform: translateX(100%);
        }
        .logout-btn {
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .logout-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #EF4444, #DC2626);
          opacity: 0;
          transition: all 0.3s ease;
          border-radius: 8px;
        }
        .logout-btn:hover::before {
          opacity: 1;
        }
        .logout-btn span {
          position: relative;
          z-index: 1;
        }
        .navbar-glass {
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }
        @media (max-width: 1024px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .mobile-menu { display: flex !important; }
        }
        @media (min-width: 1025px) {
          .mobile-menu-btn { display: none !important; }
          .mobile-menu { display: none !important; }
        }
        @media (max-width: 768px) {
          .desktop-only { display: none !important; }
        }
      `}</style>

      {/* ===== NAVBAR PRINCIPALE ===== */}
      <nav
        className={`navbar-glass ${scrolled ? 'shadow-lg' : ''}`}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          background: scrolled
            ? 'rgba(15, 23, 42, 0.92)'
            : 'rgba(15, 23, 42, 0.85)',
          height: '72px',
          borderBottom: scrolled
            ? '1px solid rgba(255,255,255,0.06)'
            : '1px solid rgba(255,255,255,0.03)',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: scrolled
            ? '0 10px 40px rgba(0,0,0,0.3), 0 0 80px rgba(99,102,241,0.03)'
            : 'none',
        }}
      >
        <div
          style={{
            maxWidth: 'var(--container-max-width)',
            margin: '0 auto',
            padding: '0 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '100%',
          }}
        >
          {/* ===== LOGO AVEC EFFET GLOW ===== */}
          <Link
            to={isAdmin ? '/admin/dashboard' : '/products'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              textDecoration: 'none',
            }}
          >
            <img
              src="/Logo.png"
              alt="Logo"
              className="logo-glow"
              style={{
                height: '40px',
                width: 'auto',
                objectFit: 'contain',
                borderRadius: '8px',
                transition: 'all 0.3s ease',
              }}
            />
            <div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  color: 'white',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.1,
                }}
              >
                SmartCommerce
                <span
                  style={{
                    background: 'var(--color-primary-gradient)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 300,
                  }}
                >
                  AI
                </span>
              </div>
              <div
                style={{
                  fontSize: '0.55rem',
                  color: 'var(--color-gray-400)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  marginTop: '-2px',
                  fontWeight: 500,
                }}
              >
                {isAdmin ? 'Admin Panel' : 'Intelligent Commerce'}
              </div>
            </div>
          </Link>

          {/* ===== LIENS DE NAVIGATION DESKTOP ===== */}
          <div
            className="desktop-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
          >
            {links.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link ${active ? 'active' : ''}`}
                  style={{
                    color: active ? 'white' : 'var(--color-gray-400)',
                    textDecoration: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '10px',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                    border: active ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'white';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.color = 'var(--color-gray-400)';
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <span
                    className="glow-dot"
                    style={{
                      background: active ? link.color : 'var(--color-gray-600)',
                      opacity: active ? 1 : 0.4,
                    }}
                  />
                  <span style={{ fontSize: '1rem' }}>{link.icon}</span>
                  <span>{link.label}</span>
                  {active && (
                    <span
                      style={{
                        fontSize: '0.55rem',
                        padding: '0.1rem 0.5rem',
                        borderRadius: '50px',
                        background: 'rgba(99,102,241,0.2)',
                        color: 'var(--color-primary-light)',
                        fontWeight: 600,
                      }}
                    >
                      ●
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* ===== UTILISATEUR + ACTIONS ===== */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            {/* Carte utilisateur */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.3rem 1rem 0.3rem 0.3rem',
                borderRadius: '50px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
              }}
            >
              {/* Avatar avec statut */}
              <div className="user-avatar" style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'var(--color-primary-gradient)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    boxShadow: '0 0 20px rgba(99,102,241,0.15)',
                  }}
                >
                  {userInitial}
                </div>
                <div
                  className="status-dot"
                  style={{
                    background: isAdmin ? '#EF4444' : '#10B981',
                  }}
                />
              </div>

              {/* Infos utilisateur */}
              <div className="desktop-only">
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: 'white',
                    fontWeight: 500,
                    lineHeight: 1.2,
                  }}
                >
                  {displayName.length > 20 ? displayName.substring(0, 20) + '...' : displayName}
                </div>
                <div
                  style={{
                    fontSize: '0.6rem',
                    color: 'var(--color-gray-400)',
                    fontWeight: 500,
                    letterSpacing: '0.05em',
                  }}
                >
                  {isAdmin ? '🔐 Administrateur' : '👤 Client'}
                </div>
              </div>
            </div>

            {/* Bouton Logout */}
            <button
              className="logout-btn"
              onClick={handleLogout}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '10px',
                border: 'none',
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#FCA5A5',
                fontSize: '0.8rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(239,68,68,0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                e.currentTarget.style.color = '#FCA5A5';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span>🚪</span>
              <span>Déconnexion</span>
            </button>
          </div>

          {/* ===== BOUTON MENU MOBILE ===== */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'none',
              border: 'none',
              color: 'white',
              fontSize: '1.8rem',
              cursor: 'pointer',
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              transition: 'all 0.3s ease',
              position: 'relative',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* ===== MENU MOBILE ===== */}
      {mobileMenuOpen && (
        <div
          className="mobile-menu"
          style={{
            position: 'fixed',
            top: '72px',
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            padding: '1.5rem',
            display: 'none',
            flexDirection: 'column',
            gap: '0.25rem',
            overflowY: 'auto',
            zIndex: 999,
            animation: 'slideDown 0.3s ease forwards',
            borderTop: '1px solid rgba(255,255,255,0.05)',
          }}
        >
          {/* Header mobile */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.04)',
              marginBottom: '0.75rem',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'var(--color-primary-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '1.1rem',
                fontWeight: 600,
              }}
            >
              {userInitial}
            </div>
            <div>
              <div style={{ color: 'white', fontWeight: 600 }}>{displayName}</div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--color-gray-400)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: isAdmin ? '#EF4444' : '#10B981',
                  }}
                />
                {isAdmin ? 'Administrateur' : 'Client'}
              </div>
            </div>
          </div>

          {/* Liens mobile */}
          {links.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className="mobile-menu-item"
                style={{
                  color: active ? 'white' : 'var(--color-gray-300)',
                  textDecoration: 'none',
                  fontSize: '1rem',
                  padding: '0.8rem 1rem',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                  border: active ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => setMobileMenuOpen(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--color-gray-300)';
                  }
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{link.icon}</span>
                <span>{link.label}</span>
                {active && (
                  <span
                    style={{
                      marginLeft: 'auto',
                      fontSize: '0.6rem',
                      padding: '0.1rem 0.6rem',
                      borderRadius: '50px',
                      background: 'rgba(99,102,241,0.2)',
                      color: 'var(--color-primary-light)',
                    }}
                  >
                    ACTIF
                  </span>
                )}
              </Link>
            );
          })}

          {/* Bouton logout mobile */}
          <button
            onClick={handleLogout}
            style={{
              marginTop: 'auto',
              padding: '0.9rem',
              borderRadius: '12px',
              border: 'none',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#FCA5A5',
              fontSize: '1rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
              e.currentTarget.style.color = '#FCA5A5';
            }}
          >
            🚪 Déconnexion
          </button>

          {/* Footer mobile */}
          <div
            style={{
              textAlign: 'center',
              padding: '1rem 0 0.5rem',
              fontSize: '0.7rem',
              color: 'var(--color-gray-500)',
              borderTop: '1px solid rgba(255,255,255,0.05)',
              marginTop: '0.5rem',
            }}
          >
            SmartCommerce AI Platform v2.0
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;