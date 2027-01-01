import { useEffect, useState } from "react";
import api from "../../api/api";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";
import RiskBadge from "../../components/RiskBadge";

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterRisk, setFilterRisk] = useState("all");

  const filteredPayments = payments.filter((p) => {
    if (filterStatus !== "all" && p.status?.toLowerCase() !== filterStatus) return false;
    if (filterRisk !== "all" && p.risk_level?.toLowerCase() !== filterRisk.toLowerCase()) return false;
    return true;
  });

  useEffect(() => {
    api.get("/admin/payments")
      .then((response) => {
        const payload = response.data;
        const parsed = 
          Array.isArray(payload) ? payload :
          Array.isArray(payload?.payments) ? payload.payments :
          Array.isArray(payload?.data) ? payload.data :
          [];
        setPayments(parsed);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader message="Chargement des paiements..." />;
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
        <span style={{ fontWeight: 600 }}>{row.fraud_score != null ? Number(row.fraud_score).toFixed(4) : "—"}</span>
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
        <h1>Gestion des Paiements</h1>
        <p>{payments.length} transactions enregistrées</p>
      </div>

      <div className="card" style={{ marginBottom: "24px", padding: "16px", display: "flex", gap: "16px", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <label style={{ fontSize: "14px", fontWeight: 600, color: "#475569" }}>Statut :</label>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          >
            <option value="all">Tous</option>
            <option value="pending">En attente</option>
            <option value="accepted">Accepté</option>
            <option value="review">À vérifier</option>
            <option value="blocked">Bloqué</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <label style={{ fontSize: "14px", fontWeight: 600, color: "#475569" }}>Niveau de risque :</label>
          <select 
            value={filterRisk} 
            onChange={(e) => setFilterRisk(e.target.value)}
            style={{ padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          >
            <option value="all">Tous</option>
            <option value="Low Risk">Low</option>
            <option value="Medium Risk">Medium</option>
            <option value="High Risk">High</option>
            <option value="Critical Risk">Critical</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredPayments}
        itemsPerPage={15}
        searchPlaceholder="Rechercher par ID, méthode ou statut..."
        searchableKeys={["id", "order_id", "payment_method", "status", "risk_level"]}
      />
    </div>
  );
}