import { useEffect, useState } from "react";
import api from "../../api/api";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";
import RiskBadge from "../../components/RiskBadge";

export default function FraudAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/fraud-alerts")
      .then((response) => setAlerts(response.data))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader message="Chargement des alertes fraude..." />;
  }

  if (alerts.length === 0) {
    return (
      <div className="page-container">
        <div className="section-header">
          <h1>Alertes Fraude</h1>
          <p>Surveillance des paiements suspects (review / blocked)</p>
        </div>
        <div className="empty-state">
          <span className="empty-state-icon">🎉</span>
          <h3>Aucune alerte fraude pour le moment.</h3>
          <p>Toutes les transactions récentes sont considérées comme sûres.</p>
        </div>
      </div>
    );
  }

  const columns = [
    { key: "id", header: "Payment ID" },
    { key: "order_id", header: "Order ID" },
    {
      key: "amount",
      header: "Montant",
      render: (row) => `${Number(row.amount).toFixed(2)} €`,
    },
    { key: "payment_method", header: "Méthode" },
    {
      key: "status",
      header: "Statut",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "fraud_score",
      header: "Fraud Score",
      render: (row) => (
        <span style={{ fontWeight: 700, color: "var(--danger)" }}>
          {row.fraud_score != null ? Number(row.fraud_score).toFixed(4) : "—"}
        </span>
      ),
    },
    {
      key: "risk_level",
      header: "Risque",
      render: (row) => <RiskBadge riskLevel={row.risk_level} />,
    },
    {
      key: "created_at",
      header: "Date",
      render: (row) => row.created_at ? new Date(row.created_at).toLocaleString() : "—",
    },
  ];

  return (
    <div className="page-container">
      <div className="section-header">
        <h1>🚨 Alertes Fraude</h1>
        <p>{alerts.length} paiements suspects détectés (review ou blocked)</p>
      </div>

      <DataTable
        columns={columns}
        data={alerts}
        itemsPerPage={15}
        searchPlaceholder="Rechercher par ID, méthode ou statut..."
        searchableKeys={["id", "order_id", "payment_method", "status", "risk_level"]}
      />
    </div>
  );
}