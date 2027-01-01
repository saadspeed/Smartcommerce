import { useState } from "react";
import api from "../../api/api";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import RiskBadge from "../../components/RiskBadge";

export default function ChurnAnalysis() {
  const [customerId, setCustomerId] = useState("12350");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setMessage("");
    setResult(null);
    setLoading(true);

    try {
      const response = await api.post("/agents/churn-analysis", {
        customer_id: customerId,
      });

      setResult(response.data);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors de l'analyse churn.");
    } finally {
      setLoading(false);
    }
  };

  const data = result?.data;
  const prediction = data?.model_prediction;
  const savedScore = data?.saved_score;

  // Derived values
  const churnProbPct = prediction?.churn_probability ? (prediction.churn_probability * 100).toFixed(2) + '%' : null;
  const thresholdPct = prediction?.threshold ? (prediction.threshold * 100).toFixed(2) + '%' : null;
  const isChurn = prediction?.predicted_churn;
  const decisionText = isChurn
    ? `Ce client est considéré comme à risque de churn car sa probabilité (${churnProbPct}) est supérieure ou égale au seuil (${thresholdPct}).`
    : `Ce client est considéré comme stable car sa probabilité (${churnProbPct}) est inférieure au seuil (${thresholdPct}).`;
  // Progress bar color based on risk level
  const riskColors = {
    low: '#28a745',
    medium: '#ffc107',
    high: '#fd7e14',
    critical: '#dc3545',
  };
  const riskLevelKey = (prediction?.risk_level || 'low').toLowerCase();
  const progressColor = riskColors[riskLevelKey] || riskColors.low;

  return (
    <div className="page-container">
      <div className="section-header">
        <h1>Churn Agent</h1>
        <p>Analysez le risque de départ d'un client à l'aide du modèle de prédiction d'attrition</p>
      </div>

      {message && <AlertMessage type="error" message={message} onClose={() => setMessage("")} />}

      <div className="card">
        <form onSubmit={handleAnalyze} className="inline-form" style={{ marginBottom: 0 }}>
          <div style={{ flex: 2 }}>
            <label className="form-label">Customer ID</label>
            <input
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              placeholder="Ex : 12350, 14880..."
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Analyse en cours..." : "📊 Analyser le churn"}
          </button>
        </form>
      </div>

      {loading && <Loader message="L'agent Churn analyse le profil client..." />}

      {!loading && !result && (
        <div style={{ textAlign: 'center', color: '#666', marginTop: '40px' }}>
          <p>Entrez un Customer ID pour analyser le risque de churn.</p>
        </div>
      )}

      {result && prediction && (
        <div className="card" style={{ padding: '24px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
          {/* Main KPI */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <h3 style={{ margin: 0 }}>Probabilité de churn</h3>
            <div style={{ fontSize: '2.5rem', fontWeight: 600, color: '#111' }}>{churnProbPct}</div>
            <RiskBadge riskLevel={prediction.risk_level} />
            <div style={{ fontSize: '1.2rem', fontWeight: 500 }}>Prediction: {isChurn ? 'Churn Risk' : 'Stable'}</div>
            <div>Seuil : {thresholdPct}</div>
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '0.9rem', marginBottom: '4px' }}>Barre de risque</div>
            <div style={{ background: '#e9ecef', borderRadius: '8px', height: '16px', overflow: 'hidden' }}>
              <div style={{ width: churnProbPct, background: progressColor, height: '100%' }} />
            </div>
          </div>

          {/* Decision */}
          <div style={{ marginBottom: '24px', fontStyle: 'italic', color: '#555' }}>{decisionText}</div>

          {/* Reason & Action */}
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
            <div className="card" style={{ flex: '1 1 200px', padding: '16px', backgroundColor: '#fffbeb', border: '1px solid #fde68a' }}>
              <h4 style={{ marginBottom: '8px', fontSize: '14px' }}>💡 Raison principale</h4>
              <p style={{ fontWeight: 600 }}>{prediction.main_reason || 'Non spécifiée'}</p>
            </div>
            <div className="card" style={{ flex: '1 1 200px', padding: '16px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <h4 style={{ marginBottom: '8px', fontSize: '14px' }}>✅ Action recommandée</h4>
              <p style={{ fontWeight: 600 }}>{prediction.recommended_action || 'Non spécifiée'}</p>
            </div>
          </div>

          {/* Features */}
          {prediction.features && (
            <div>
              <h4 style={{ marginBottom: '12px' }}>Caractéristiques client</h4>
              <div className="churn-features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px,1fr))', gap: '12px' }}>
                {Object.entries(prediction.features).map(([key, value]) => (
                  <div key={key} className="churn-feature-card" style={{ background: '#f8f9fa', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                    <div className="churn-feature-label" style={{ fontSize: '0.85rem', color: '#555' }}>{key}</div>
                    <div className="churn-feature-val" style={{ fontWeight: 600, marginTop: '4px' }}>
                      {typeof value === 'number' ? value.toFixed(4) : String(value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {result && !prediction && (
        <div>
          <h4>Données retournées</h4>
          <pre>{JSON.stringify(savedScore || data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}