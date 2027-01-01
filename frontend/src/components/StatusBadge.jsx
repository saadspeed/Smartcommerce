import React from "react";

const StatusBadge = ({ status }) => {
  const getBadgeClass = (statusStr) => {
    if (!statusStr) return "badge-secondary";
    const s = statusStr.toLowerCase();
    if (s === "pending") return "badge-warning";
    if (s === "paid" || s === "accepted" || s === "success") return "badge-success";
    if (s === "review") return "badge-info";
    if (s === "blocked" || s === "failed") return "badge-danger";
    return "badge-secondary";
  };

  const getLabel = (statusStr) => {
    if (!statusStr) return "Inconnu";
    const s = statusStr.toLowerCase();
    switch (s) {
      case "pending":
        return "En attente";
      case "paid":
        return "Payé";
      case "accepted":
        return "Accepté";
      case "review":
        return "À vérifier";
      case "blocked":
        return "Bloqué";
      case "failed":
        return "Échoué";
      default:
        return statusStr;
    }
  };

  return <span className={`badge ${getBadgeClass(status)}`}>{getLabel(status)}</span>;
};

export default StatusBadge;
