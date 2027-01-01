import React from "react";

const AlertMessage = ({ type = "info", message, onClose }) => {
  if (!message) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return "✓";
      case "error":
        return "⚠";
      case "warning":
        return "⚡";
      case "info":
      default:
        return "ℹ";
    }
  };

  return (
    <div className={`alert alert-${type}`}>
      <span className="alert-icon">{getIcon()}</span>
      <div className="alert-content">{message}</div>
      {onClose && (
        <button className="alert-close" onClick={onClose}>
          &times;
        </button>
      )}
    </div>
  );
};

export default AlertMessage;
