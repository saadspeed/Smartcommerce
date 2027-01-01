import React from "react";

export default function StatusBadge({ status }) {
  const statusConfig = {
    pending: { label: "En attente", className: "status-badge pending" },
    paid: { label: "Payé", className: "status-badge paid" },
    review: { label: "En révision", className: "status-badge review" },
    blocked: { label: "Bloqué", className: "status-badge blocked" },
  };

  const config = statusConfig[String(status).toLowerCase()] || {
    label: status,
    className: "status-badge generic",
  };

  return (
    <span className={config.className}>
      <span className="dot"></span>
      <span>{config.label}</span>
    </span>
  );
}
