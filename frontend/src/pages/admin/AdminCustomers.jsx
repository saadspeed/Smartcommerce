import { useEffect, useState } from "react";
import api from "../../api/api";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/customers")
      .then((response) => {
        const payload = response.data;
        const parsed = 
          Array.isArray(payload) ? payload :
          Array.isArray(payload?.customers) ? payload.customers :
          Array.isArray(payload?.data) ? payload.data :
          [];
        setCustomers(parsed);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader message="Chargement de la liste des clients..." />;
  }

  const columns = [
    { key: "id", header: "ID" },
    { key: "username", header: "Nom d'utilisateur" },
    { key: "email", header: "Email" },
    {
      key: "role",
      header: "Rôle",
      render: (row) => (
        <span className={`badge ${row.role === "admin" ? "badge-warning" : "badge-info"}`}>
          {row.role}
        </span>
      ),
    },
    { key: "customer_id", header: "Customer ID" },
    {
      key: "created_at",
      header: "Date d'inscription",
      render: (row) => row.created_at ? new Date(row.created_at).toLocaleDateString() : "—",
    },
  ];

  return (
    <div className="page-container">
      <div className="section-header">
        <h1>Gestion des Clients</h1>
        <p>{customers.length} clients enregistrés dans la base de données</p>
      </div>

      <DataTable
        columns={columns}
        data={customers}
        itemsPerPage={15}
        searchPlaceholder="Rechercher par nom, email ou customer ID..."
        searchableKeys={["username", "email", "customer_id", "role"]}
      />
    </div>
  );
}