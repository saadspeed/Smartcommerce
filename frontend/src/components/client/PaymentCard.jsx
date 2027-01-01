import React from "react";
import StatusBadge from "./StatusBadge";
import RiskBadge from "./RiskBadge";
import { ShieldCheck, Calendar, CreditCard, DollarSign } from "lucide-react";

export default function PaymentCard({ payment }) {
  const date = new Date(payment.created_at).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const amount = typeof payment.amount === "number" ? payment.amount : 0;
  const fraudScore = payment.fraud_score !== undefined ? payment.fraud_score : 0;

  return (
    <div className="payment-card">
      <div className="payment-card-header">
        <div className="payment-id-group">
          <CreditCard className="text-gray" size={18} />
          <span className="payment-id-label">Paiement #{payment.id}</span>
        </div>
        <StatusBadge status={payment.status} />
      </div>

      <div className="payment-card-body">
        <div className="payment-details-grid">
          <div className="detail-item">
            <span className="detail-lbl">Commande</span>
            <span className="detail-val">#{payment.order_id}</span>
          </div>
          <div className="detail-item">
            <span className="detail-lbl">Méthode</span>
            <span className="detail-val method-pill">{payment.payment_method}</span>
          </div>
          <div className="detail-item">
            <span className="detail-lbl">Date</span>
            <span className="detail-val">{date}</span>
          </div>
          <div className="detail-item">
            <span className="detail-lbl">Montant</span>
            <span className="detail-val price-text">{amount.toFixed(2)} €</span>
          </div>
        </div>

        {/* AI Fraud Shield Information */}
        <div className="payment-security-shield">
          <div className="shield-header">
            <ShieldCheck size={14} className="text-blue" />
            <span className="shield-title">SmartCommerce AI Fraud Shield</span>
          </div>
          <div className="shield-body">
            <div className="shield-metric">
              <span className="metric-lbl">Fraud Score :</span>
              <span className="metric-val">{fraudScore.toFixed(4)}</span>
            </div>
            <div className="shield-metric">
              <span className="metric-lbl">Risk Level :</span>
              <RiskBadge riskLevel={payment.risk_level} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
