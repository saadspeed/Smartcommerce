import React from "react";

export default function EmptyState({ 
  title, 
  description, 
  actionLabel, 
  onAction, 
  icon = "📦" 
}) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon">{icon}</span>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-description">{description}</p>
      {onAction && actionLabel && (
        <button className="empty-state-action-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
