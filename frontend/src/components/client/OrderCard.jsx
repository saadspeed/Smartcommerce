import React from "react";
import StatusBadge from "./StatusBadge";
import { Calendar, Package, ArrowRight } from "lucide-react";

export default function OrderCard({ order, onViewDetail, isActive = false }) {
  const date = new Date(order.created_at).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const total = typeof order.total_amount === "number" ? order.total_amount : 0;
  const itemsCount = Array.isArray(order.items) ? order.items.length : 0;

  return (
    <div className={`order-card ${isActive ? "active" : ""}`}>
      <div className="order-card-header">
        <div className="order-id-group">
          <Package className="text-gray" size={18} />
          <span className="order-id-label">Commande #{order.id}</span>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="order-card-body">
        <div className="order-info-row">
          <Calendar size={14} className="text-gray" />
          <span className="order-date">{date}</span>
        </div>

        <div className="order-stats-row">
          <div className="stat-group">
            <span className="stat-lbl">Articles</span>
            <span className="stat-val">{itemsCount}</span>
          </div>
          <div className="stat-group">
            <span className="stat-lbl">Total</span>
            <span className="stat-val total-price">{total.toFixed(2)} €</span>
          </div>
        </div>
      </div>

      <div className="order-card-footer">
        <button 
          className="order-detail-btn"
          onClick={() => onViewDetail(order.id)}
        >
          <span>Consulter les détails</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
