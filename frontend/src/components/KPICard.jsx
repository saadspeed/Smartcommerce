import React from "react";

const KPICard = ({ title, value, icon, description, type = "primary" }) => {
  return (
    <div className={`kpi-card kpi-card-${type}`}>
      <div className="kpi-card-header">
        <span className="kpi-card-title">{title}</span>
        {icon && <span className="kpi-card-icon">{icon}</span>}
      </div>
      <div className="kpi-card-value">{value}</div>
      {description && <div className="kpi-card-description">{description}</div>}
    </div>
  );
};

export default KPICard;
