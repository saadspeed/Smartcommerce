import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/products");
      }
    } catch (err) {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Left Column (like Register) */}
        <div style={styles.leftCol}>
          <div style={styles.brandBadge}>
             SmartCommerce AI
          </div>
          <h1 style={styles.title}>
            Bon retour parmi <span style={styles.gradientText}>nous</span>
          </h1>
          <p style={styles.subtitle}>
            Connectez-vous pour accéder à vos recommandations, suivre vos commandes et profiter d'une expérience d'achat intelligente.
          </p>

          <div style={styles.illustration}>
            <div style={styles.shoppingBagMock}>SC</div>
          </div>
        </div>

        {/* Right Column - Form */}
        <div style={styles.rightCol}>
          <h2 style={styles.formTitle}>Connexion</h2>

          {error && <div style={styles.errorAlert}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="exemple@email.com"
                style={styles.input}
                disabled={loading}
              />
            </div>

            <div style={styles.inputGroup}>
              <div style={styles.labelRow}>
                <label style={styles.label}>Mot de passe</label>
                <a href="#" style={styles.forgotLink}>Mot de passe oublié ?</a>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={styles.input}
                disabled={loading}
              />
            </div>

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? (
                "Connexion en cours..."
              ) : (
                <>
                  <span style={{ marginRight: '8px' }}>🔐</span>
                  Se connecter
                </>
              )}
            </button>

            <div style={styles.divider}>
              <span style={styles.dividerText}>ou</span>
            </div>

            <button type="button" style={styles.googleBtn} disabled={loading}>
               <span style={{fontWeight: 'bold', color: '#EA4335', marginRight: '8px'}}>G</span> Continuer avec Google
            </button>

            <div style={styles.registerPrompt}>
              Nouveau sur SmartCommerce AI ? <Link to="/register" style={styles.link}>Créer un compte</Link>
            </div>
          </form>
        </div>

      </div>

      <style>{`
        @media (max-width: 1024px) {
          .login-container {
            flex-direction: column !important;
            height: auto !important;
            max-width: 500px !important;
          }
          .login-left, .login-right {
            width: 100% !important;
            padding: 2.5rem !important;
          }
        }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F8FAFC',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1rem',
    fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
  },
  container: {
    display: 'flex',
    width: '100%',
    maxWidth: '1000px',
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
    className: 'login-container',
  },
  leftCol: {
    width: '45%',
    padding: '4rem 3rem',
    backgroundColor: '#F8FAFC',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
    className: 'login-left',
  },
  rightCol: {
    width: '55%',
    padding: '4rem 4rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    className: 'login-right',
  },
  brandBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0.4rem 0.8rem',
    backgroundColor: 'rgba(109, 91, 255, 0.1)',
    color: '#6D5BFF',
    borderRadius: '50px',
    fontSize: '0.85rem',
    fontWeight: '600',
    marginBottom: '1.5rem',
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: '2.4rem',
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: '1.2',
    marginBottom: '1rem',
    margin: 0,
  },
  gradientText: {
    background: 'linear-gradient(135deg, #4F35FF 0%, #2563EB 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: '1rem',
    color: '#64748B',
    lineHeight: '1.6',
    marginBottom: '2rem',
  },
  illustration: {
    marginTop: 'auto',
    position: 'absolute',
    bottom: '-20px',
    right: '-20px',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(109,91,255,0.15) 0%, rgba(248,250,252,0) 70%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    opacity: 0.8,
  },
  shoppingBagMock: {
    width: '120px',
    height: '140px',
    backgroundColor: '#6D5BFF',
    borderRadius: '16px',
    boxShadow: '0 20px 30px rgba(109, 91, 255, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#FFFFFF',
    fontSize: '2rem',
    fontWeight: '800',
    position: 'relative',
  },
  formTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: '1.5rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#0F172A',
  },
  forgotLink: {
    fontSize: '0.8rem',
    color: '#4F35FF',
    textDecoration: 'none',
    fontWeight: '500',
  },
  input: {
    padding: '0.85rem 1rem',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    fontSize: '0.95rem',
    color: '#0F172A',
    outline: 'none',
    transition: 'all 0.2s',
    width: '100%',
    boxSizing: 'border-box',
  },
  submitBtn: {
    padding: '1rem',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #4F35FF 0%, #2563EB 100%)',
    color: '#FFFFFF',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.2s, box-shadow 0.2s',
    marginTop: '0.5rem',
    boxShadow: '0 10px 20px rgba(79, 53, 255, 0.2)',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    textAlign: 'center',
    margin: '1rem 0',
  },
  dividerText: {
    flex: 1,
    borderBottom: '1px solid #E2E8F0',
    lineHeight: '0.1em',
    color: '#94A3B8',
    fontSize: '0.85rem',
  },
  googleBtn: {
    padding: '0.875rem',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s',
  },
  registerPrompt: {
    textAlign: 'center',
    fontSize: '0.9rem',
    color: '#64748B',
    marginTop: '1rem',
  },
  link: {
    color: '#4F35FF',
    textDecoration: 'none',
    fontWeight: '600',
  },
  errorAlert: {
    padding: '1rem',
    backgroundColor: '#FEF2F2',
    color: '#B91C1C',
    borderRadius: '12px',
    fontSize: '0.9rem',
    marginBottom: '1.5rem',
    border: '1px solid #FCA5A5',
  },
};
