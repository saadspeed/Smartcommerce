import React from "react";

export default function ClientKPICard({ title, value, icon, trend, color = "blue" }) {
  // Config colors
  const colorMap = {
    blue: { bg: "#EFF6FF", text: "#2563EB", border: "rgba(37,99,235,0.1)" },
    purple: { bg: "#F5F3FF", text: "#7C3AED", border: "rgba(124,58,237,0.1)" },
    cyan: { bg: "#ECFEFF", text: "#06B6D4", border: "rgba(6,182,212,0.1)" },
    green: { bg: "#ECFDF5", text: "#10B981", border: "rgba(16,185,129,0.1)" },
    orange: { bg: "#FFFBEB", text: "#F59E0B", border: "rgba(245,158,11,0.1)" },
  };

  const config = colorMap[color] || colorMap.blue;

  return (
    <div className="client-kpi-card">
      <div className="kpi-card-inner">
        <div className="kpi-details">
          <span className="kpi-card-title">{title}</span>
          <span className="kpi-card-value">{value}</span>
        </div>
        <div 
          className="kpi-card-icon" 
          style={{ 
            backgroundColor: config.bg, 
            color: config.text,
            borderColor: config.border
          }}
        >
          {icon}
        </div>
      </div>
      {trend && (
        <div className="kpi-card-trend">
          <span className="trend-percentage">{trend}</span>
          <span className="trend-text">ce mois</span>
        </div>
      )}
    </div>
  );
}
