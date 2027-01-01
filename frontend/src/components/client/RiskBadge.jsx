import React from "react";

export default function RiskBadge({ riskLevel }) {
  const normalized = String(riskLevel).toLowerCase();
  
  let badgeClass = "risk-badge";
  let label = riskLevel;

  if (normalized.includes("low")) {
    badgeClass += " low";
    label = "Risque Faible";
  } else if (normalized.includes("medium")) {
    badgeClass += " medium";
    label = "Risque Modéré";
  } else if (normalized.includes("high")) {
    badgeClass += " high";
    label = "Risque Élevé";
  } else if (normalized.includes("critical")) {
    badgeClass += " critical";
    label = "Critique";
  } else {
    badgeClass += " generic";
  }

  return (
    <span className={badgeClass}>
      <span>🛡️ {label}</span>
    </span>
  );
}
