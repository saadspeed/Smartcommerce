import { useEffect, useState } from "react";
import api from "../../api/api";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/products")
      .then((response) => {
        const payload = response.data;
        const parsed = 
          Array.isArray(payload) ? payload :
          Array.isArray(payload?.products) ? payload.products :
          Array.isArray(payload?.data) ? payload.data :
          [];
        setProducts(parsed);
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader message="Chargement des produits..." />;
  }

  const columns = [
    { key: "id", header: "ID" },
    { key: "stock_code", header: "Stock Code" },
    {
      key: "description",
      header: "Description",
      render: (row) => (
        <span title={row.description} style={{ maxWidth: "280px", display: "inline-block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {row.description}
        </span>
      ),
    },
    {
      key: "unit_price",
      header: "Prix",
      render: (row) => `${Number(row.unit_price).toFixed(2)} €`,
    },
    { key: "category", header: "Catégorie" },
    { key: "country", header: "Pays" },
    {
      key: "is_active",
      header: "Actif",
      render: (row) => (
        <span className={`badge ${row.is_active ? "badge-success" : "badge-danger"}`}>
          {row.is_active ? "Oui" : "Non"}
        </span>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="section-header">
        <h1>Gestion des Produits</h1>
        <p>{products.length} produits dans le catalogue</p>
      </div>

      <DataTable
        columns={columns}
        data={products}
        itemsPerPage={15}
        searchPlaceholder="Rechercher par description, code ou catégorie..."
        searchableKeys={["stock_code", "description", "category", "country"]}
      />
    </div>
  );
}