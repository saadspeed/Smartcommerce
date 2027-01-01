import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { Star, Shield, Package, ShoppingBag } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
    termsAccepted: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!formData.full_name) {
      setError("Le nom complet est obligatoire.");
      return;
    }
    if (!formData.email) {
      setError("L'email est obligatoire.");
      return;
    }
    if (formData.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!formData.termsAccepted) {
      setError("Vous devez accepter les Conditions Générales.");
      return;
    }

    setLoading(true);

    try {
      // Mapping full_name to username for FastAPI backend
      const payload = {
        username: formData.full_name,
        email: formData.email,
        password: formData.password,
        role: "client",
      };

      await register(payload);
      
      setSuccess(true);
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      if (err.response?.status === 400 && err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Impossible de contacter le serveur ou erreur inattendue.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        
        {/* Colonne Gauche - Illustration et Avantages */}
        <div style={styles.leftCol}>
          <div style={styles.brandBadge}>
            <ShoppingBag size={14} style={{ marginRight: '6px' }} />
            Rejoignez SmartCommerce AI
          </div>
          <h1 style={styles.title}>
            Créer un compte <span style={styles.gradientText}>client</span>
          </h1>
          <p style={styles.subtitle}>
            Rejoignez SmartCommerce AI et profitez d'une expérience d'achat intelligente et personnalisée.
          </p>

          <div style={styles.features}>
            <div style={styles.featureItem}>
              <div style={styles.featureIconWrap}>
                <Star size={20} color="#6D5BFF" />
              </div>
              <div>
                <h4 style={styles.featureTitle}>Recommandations personnalisées</h4>
                <p style={styles.featureDesc}>Découvrez des produits adaptés à vos besoins grâce à notre IA.</p>
              </div>
            </div>
            
            <div style={styles.featureItem}>
              <div style={styles.featureIconWrap}>
                <Shield size={20} color="#6D5BFF" />
              </div>
              <div>
                <h4 style={styles.featureTitle}>Paiements sécurisés</h4>
                <p style={styles.featureDesc}>Vos transactions sont 100% protégées avec un cryptage avancé.</p>
              </div>
            </div>

            <div style={styles.featureItem}>
              <div style={styles.featureIconWrap}>
                <Package size={20} color="#6D5BFF" />
              </div>
              <div>
                <h4 style={styles.featureTitle}>Suivi de commandes</h4>
                <p style={styles.featureDesc}>Suivez vos commandes en temps réel et soyez notifié à chaque étape.</p>
              </div>
            </div>
          </div>
          
          <div style={styles.illustration}>
            <div style={styles.shoppingBagMock}>SC</div>
          </div>
        </div>

        {/* Colonne Droite - Formulaire */}
        <div style={styles.rightCol}>
          <h2 style={styles.formTitle}>Informations personnelles</h2>
          
          {error && <div style={styles.errorAlert}>{error}</div>}
          {success && <div style={styles.successAlert}>Compte créé avec succès. Redirection...</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.row}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nom complet <span style={styles.required}>*</span></label>
                <input 
                  type="text" 
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Votre nom complet" 
                  style={styles.input}
                  disabled={loading}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email <span style={styles.required}>*</span></label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="exemple@email.com" 
                  style={styles.input}
                  disabled={loading}
                />
              </div>
            </div>

            <div style={styles.row}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Téléphone (optionnel)</label>
                <input 
                  type="tel" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="06 12 34 56 78" 
                  style={styles.input}
                  disabled={loading}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Adresse (optionnel)</label>
                <input 
                  type="text" 
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Votre adresse complète" 
                  style={styles.input}
                  disabled={loading}
                />
              </div>
            </div>

            <h2 style={{...styles.formTitle, marginTop: '1.5rem'}}>Sécurité</h2>

            <div style={styles.row}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Mot de passe <span style={styles.required}>*</span></label>
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 caractères" 
                  style={styles.input}
                  disabled={loading}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Confirmer le mot de passe <span style={styles.required}>*</span></label>
                <input 
                  type="password" 
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirmez votre mot de passe" 
                  style={styles.input}
                  disabled={loading}
                />
              </div>
            </div>

            <div style={styles.checkboxGroup}>
              <input 
                type="checkbox" 
                id="terms" 
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleChange}
                style={styles.checkbox}
                disabled={loading}
              />
              <label htmlFor="terms" style={styles.checkboxLabel}>
                J'accepte les <a href="#" style={styles.link}>Conditions Générales</a> et la <a href="#" style={styles.link}>Politique de Confidentialité</a> <span style={styles.required}>*</span>
              </label>
            </div>

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? (
                "Création en cours..."
              ) : (
                <>
                  <span style={{ marginRight: '8px' }}>👤</span>
                  Créer mon compte
                </>
              )}
            </button>
            
            <div style={styles.divider}>
              <span style={styles.dividerText}>ou</span>
            </div>
            
            <button type="button" style={styles.googleBtn} disabled={loading}>
               <span style={{fontWeight: 'bold', color: '#EA4335', marginRight: '8px'}}>G</span> Continuer avec Google
            </button>

            <div style={styles.loginPrompt}>
              Vous avez déjà un compte ? <Link to="/login" style={styles.link}>Se connecter</Link>
            </div>
          </form>
        </div>
      </div>
      <style>{`
        @media (max-width: 1024px) {
          .register-container {
            flex-direction: column !important;
            height: auto !important;
          }
          .register-left, .register-right {
            width: 100% !important;
            padding: 2rem !important;
          }
        }
        @media (max-width: 768px) {
          .register-row {
            flex-direction: column !important;
            gap: 1rem !important;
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
    maxWidth: '1200px',
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
  },
  leftCol: {
    width: '40%',
    padding: '4rem 3rem',
    backgroundColor: '#F8FAFC',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
  },
  rightCol: {
    width: '60%',
    padding: '4rem 4rem',
    display: 'flex',
    flexDirection: 'column',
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
    fontSize: '2.8rem',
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
    fontSize: '1.05rem',
    color: '#64748B',
    lineHeight: '1.6',
    marginBottom: '3rem',
  },
  features: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    marginBottom: '3rem',
    position: 'relative',
    zIndex: 2,
  },
  featureItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
  },
  featureIconWrap: {
    width: '40px',
    height: '40px',
    borderRadius: '12px',
    backgroundColor: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 10px rgba(109, 91, 255, 0.1)',
    flexShrink: 0,
  },
  featureTitle: {
    fontSize: '0.95rem',
    fontWeight: '700',
    color: '#0F172A',
    margin: '0 0 0.2rem 0',
  },
  featureDesc: {
    fontSize: '0.85rem',
    color: '#64748B',
    margin: 0,
    lineHeight: '1.4',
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
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: '1.5rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  row: {
    display: 'flex',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#0F172A',
  },
  required: {
    color: '#EF4444',
  },
  input: {
    padding: '0.75rem 1rem',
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
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginTop: '0.5rem',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    accentColor: '#6D5BFF',
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '0.85rem',
    color: '#64748B',
  },
  link: {
    color: '#4F35FF',
    textDecoration: 'none',
    fontWeight: '600',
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
    marginTop: '1rem',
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
  loginPrompt: {
    textAlign: 'center',
    fontSize: '0.9rem',
    color: '#64748B',
    marginTop: '1rem',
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
  successAlert: {
    padding: '1rem',
    backgroundColor: '#F0FDF4',
    color: '#15803D',
    borderRadius: '12px',
    fontSize: '0.9rem',
    marginBottom: '1.5rem',
    border: '1px solid #86EFAC',
  }
};
