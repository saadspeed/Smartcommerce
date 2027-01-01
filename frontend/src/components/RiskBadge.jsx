import React from "react";

const RiskBadge = ({ riskLevel }) => {
  const getBadgeClass = (risk) => {
    if (!risk) return "risk-badge-low";
    const r = risk.toLowerCase();
    if (r.includes("high")) return "risk-badge-high";
    if (r.includes("medium")) return "risk-badge-medium";
    return "risk-badge-low";
  };

  return (
    <span className={`risk-badge ${getBadgeClass(riskLevel)}`}>
      {riskLevel || "Low Risk"}
    </span>
  );
};

export default RiskBadge;
