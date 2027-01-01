import { useState } from "react";
import api from "../../api/api";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import RiskBadge from "../../components/RiskBadge";

export default function FraudAnalysis() {
  const [orderId, setOrderId] = useState(1);
  const [customerId, setCustomerId] = useState("12347");
  const [amount, setAmount] = useState(500);
  const [paymentMethod, setPaymentMethod] = useState("TRANSFER");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const paymentMethods = ["TRANSFER", "CASH_OUT", "PAYMENT", "DEBIT", "CASH_IN"];

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setMessage("");
    setResult(null);
    setLoading(true);

    try {
      const response = await api.post("/agents/fraud-analysis", {
        order_id: Number(orderId),
        customer_id: customerId,
        amount: Number(amount),
        payment_method: paymentMethod,
      });

      setResult(response.data);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors de l'analyse fraude.");
    } finally {
      setLoading(false);
    }
  };

  const data = result?.data;

  return (
    <div className="page-container">
      <div className="section-header">
        <h1>Fraud Agent</h1>
        <p>Testez manuellement une transaction avec le modèle de détection de fraude</p>
      </div>

      <div className="alert alert-info" style={{ marginBottom: "24px" }}>
        <div className="alert-icon">ℹ️</div>
        <div className="alert-content">
          <strong>Cette analyse est destinée à l'administrateur pour contrôler les transactions suspectes.</strong>
        </div>
      </div>

      {message && <AlertMessage type="error" message={message} onClose={() => setMessage("")} />}

      <div className="grid" style={{ gridTemplateColumns: "1fr 1.5fr", alignItems: "start" }}>
        <div className="card">
          <h3 className="card-title">Paramètres de la transaction</h3>
          <form onSubmit={handleAnalyze}>
            <div className="form-group">
              <label className="form-label">Order ID</label>
              <input
                type="number"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Customer ID</label>
              <input
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Montant (€)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Méthode de paiement</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {paymentMethods.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Analyse en cours..." : "🔍 Analyser la fraude"}
            </button>
          </form>
        </div>

        <div>
          {loading && <Loader message="L'agent de fraude analyse la transaction..." />}

          {result && (
            <div className="agent-results-card" style={{ marginTop: 0 }}>
              <div className="agent-results-header">
                <h3>Résultat Fraude</h3>
                <span className="agent-badge">{result.agent || "Fraud Agent"}</span>
              </div>

              <div style={{ display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
                <span className="badge badge-info">{result.intent || "Analyse Fraude"}</span>
                <span className="badge badge-success">{result.status}</span>
              </div>

              <div className="agent-kpi-grid">
                {data?.service && (
                  <div className="agent-kpi-item">
                    <div className="agent-kpi-label">Service</div>
                    <div className="agent-kpi-value" style={{ fontSize: "14px" }}>{data.service}</div>
                  </div>
                )}
                {data?.model_type && (
                  <div className="agent-kpi-item">
                    <div className="agent-kpi-label">Modèle</div>
                    <div className="agent-kpi-value" style={{ fontSize: "14px" }}>{data.model_type}</div>
                  </div>
                )}
                <div className="agent-kpi-item">
                  <div className="agent-kpi-label">Probabilité Fraude</div>
                  <div className="agent-kpi-value">
                    {data?.fraud_probability != null ? Number(data.fraud_probability).toFixed(4) : "—"}
                  </div>
                </div>
                <div className="agent-kpi-item">
                  <div className="agent-kpi-label">Prédiction</div>
                  <div className="agent-kpi-value">
                    <span className={`badge ${data?.predicted_fraud ? "badge-danger" : "badge-success"}`}>
                      {data?.predicted_fraud ? "Frauduleux" : "Légitime"}
                    </span>
                  </div>
                </div>
                {data?.hybrid_score != null && (
                  <div className="agent-kpi-item">
                    <div className="agent-kpi-label">Score Hybride</div>
                    <div className="agent-kpi-value">{Number(data.hybrid_score).toFixed(4)}</div>
                  </div>
                )}
                <div className="agent-kpi-item">
                  <div className="agent-kpi-label">Niveau de risque</div>
                  <div className="agent-kpi-value">
                    <RiskBadge riskLevel={data?.risk_level} />
                  </div>
                </div>
              </div>

              {data?.prediction && (
                <div className="card" style={{ marginTop: "16px", backgroundColor: "#f8fafc" }}>
                  <h4 style={{ marginBottom: "4px", fontSize: "14px" }}>Décision</h4>
                  <p style={{ fontWeight: 600 }}>{data.prediction}</p>
                </div>
              )}

              <h4 style={{ marginTop: "16px", marginBottom: "8px" }}>Données complètes</h4>
              <pre>{JSON.stringify(data, null, 2)}</pre>
            </div>
          )}

          {!result && !loading && (
            <div className="empty-state" style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <span className="empty-state-icon">🛡️</span>
              <h3>Prêt pour l'analyse</h3>
              <p>Renseignez les paramètres de la transaction puis cliquez sur "Analyser".</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}