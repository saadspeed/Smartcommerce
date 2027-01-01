import React from "react";
import { Sparkles } from "lucide-react";

export default function Loader({ message = "Chargement intelligent en cours..." }) {
  return (
    <div className="loader-container">
      <div className="spinner-glow-wrap">
        <div className="spinner-glow"></div>
        <div className="spinner-center-icon">
          <Sparkles className="sparkle-pulse" size={20} />
        </div>
      </div>
      <p className="loader-message">{message}</p>
    </div>
  );
}
