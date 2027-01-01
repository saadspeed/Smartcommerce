import { useEffect, useState } from "react";
import api from "../../api/api";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";
import { Trash2 } from "lucide-react";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    api.get("/admin/orders")
      .then((response) => {
        const payload = response.data;
        const parsed = 
          Array.isArray(payload) ? payload :
          Array.isArray(payload?.orders) ? payload.orders :
          Array.isArray(payload?.data) ? payload.data :
          [];
        setOrders(parsed);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette commande ?")) {
      return;
    }

    try {
      setErrorMsg("");
      setSuccessMsg("");
      
      // Try calling the admin delete endpoint
      await api.delete(`/admin/orders/${orderId}`);
      
      // Update local state
      setOrders((prev) => prev.filter((order) => order.id !== orderId));
      setSuccessMsg("Commande supprimée avec succès.");
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (error) {
      console.error("Erreur suppression commande:", error);
      setErrorMsg("Impossible de supprimer cette commande. Vérifiez si l'endpoint DELETE existe côté backend.");
      setTimeout(() => setErrorMsg(""), 5000);
    }
  };

  if (loading) {
    return <Loader message="Chargement des commandes..." />;
  }

  const columns = [
    { key: "id", header: "Order ID" },
    { key: "user_id", header: "User ID" },
    { key: "customer_id", header: "Customer ID" },
    {
      key: "total_amount",
      header: "Montant",
      render: (row) => `${Number(row.total_amount).toFixed(2)} €`,
    },
    {
      key: "status",
      header: "Statut",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "created_at",
      header: "Date",
      render: (row) => row.created_at ? new Date(row.created_at).toLocaleString() : "—",
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <button 
          className="btn-delete-order" 
          onClick={() => handleDeleteOrder(row.id)}
          title="Supprimer"
        >
          <Trash2 size={16} /> Supprimer
        </button>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="section-header">
        <h1>Gestion des Commandes</h1>
        <p>{orders.length} commandes enregistrées</p>
      </div>

      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: "20px" }}>
          <div className="alert-content">{successMsg}</div>
        </div>
      )}
      
      {errorMsg && (
        <div className="alert alert-error" style={{ marginBottom: "20px" }}>
          <div className="alert-content">{errorMsg}</div>
        </div>
      )}

      <DataTable
        columns={columns}
        data={orders}
        itemsPerPage={15}
        searchPlaceholder="Rechercher par Order ID, Customer ID ou statut..."
        searchableKeys={["id", "customer_id", "status"]}
      />
    </div>
  );
}