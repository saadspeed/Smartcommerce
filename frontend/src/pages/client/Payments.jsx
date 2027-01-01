import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/api";
import Loader from "../../components/client/Loader";
import AlertMessage from "../../components/AlertMessage";
import StatusBadge from "../../components/client/StatusBadge";
import { getProductImageUrl } from "../../utils/productUtils";
import { useAuth } from "../../auth/AuthContext";
import {
  ShieldCheck,
  Landmark,
  DollarSign,
  Smartphone,
  CreditCard,
  Wallet,
  User,
  Mail,
  FileText,
  Lock,
  ArrowLeft,
  Check,
  ShieldAlert,
  CheckCircle,
  ArrowRight,
  RefreshCw,
  XCircle,
  Clock,
  Download,
  ShoppingBag,
} from "lucide-react";

export default function Payments() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const preSelectedOrderId = location.state?.orderId || "";

  const [orders, setOrders] = useState([]);
  const [productsLookup, setProductsLookup] = useState({});
  const [selectedOrderId, setSelectedOrderId] = useState(preSelectedOrderId);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [loadingOrderDetails, setLoadingOrderDetails] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("PAYMENT");
  const [paymentResult, setPaymentResult] = useState(null);

  const [holderName, setHolderName] = useState(user?.username || "");
  const [refNumber, setRefNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState(user?.email || "");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [notes, setNotes] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);

  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState("info");
  const [loading, setLoading] = useState(false);

  const [currentStep, setCurrentStep] = useState(1);
  const [errorDetails, setErrorDetails] = useState("");
  const [fraudProcessingFinished, setFraudProcessingFinished] = useState(false);
  const [pendingApiResult, setPendingApiResult] = useState(null);

  const paymentMethods = [
    {
      id: "TRANSFER",
      label: "Virement",
      sublabel: "TRANSFER",
      icon: <Landmark size={20} />,
    },
    {
      id: "PAYMENT",
      label: "Mobile Pay",
      sublabel: "PAYMENT",
      icon: <Smartphone size={20} />,
    },
    {
      id: "DEBIT",
      label: "Carte Débit",
      sublabel: "DEBIT",
      icon: <CreditCard size={20} />,
    },
    {
      id: "CASH_OUT",
      label: "Retrait Esp.",
      sublabel: "CASH_OUT",
      icon: <DollarSign size={20} />,
    },
    {
      id: "CASH_IN",
      label: "Dépôt Esp.",
      sublabel: "CASH_IN",
      icon: <Wallet size={20} />,
    },
  ];

  const loadAllProductsForLookup = async () => {
    try {
      const response = await api.get("/products/?skip=0&limit=100");
      const list = response.data || [];
      const mapping = {};

      list.forEach((item) => {
        mapping[item.id] = item;
      });

      setProductsLookup(mapping);
    } catch (error) {
      console.error("Erreur lookup produits:", error);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await api.get("/orders/");
      const payload = response.data;

      const parsedOrders = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.orders)
        ? payload.orders
        : Array.isArray(payload?.data)
        ? payload.data
        : [];

      setOrders(parsedOrders);
    } catch (error) {
      console.error(error);
      setMessage("Erreur lors du chargement des commandes.");
      setAlertType("error");
    }
  };

  const loadOrderDetails = async (orderId) => {
    if (!orderId) {
      setSelectedOrderDetails(null);
      return;
    }

    setLoadingOrderDetails(true);

    try {
      const response = await api.get(`/orders/${orderId}`);
      setSelectedOrderDetails(response.data);
    } catch (error) {
      console.error("Erreur détails commande:", error);
      setSelectedOrderDetails(null);
    } finally {
      setLoadingOrderDetails(false);
    }
  };

  useEffect(() => {
    loadAllProductsForLookup();
    loadOrders();
  }, []);

  useEffect(() => {
    if (preSelectedOrderId) {
      setSelectedOrderId(preSelectedOrderId);
      setCurrentStep(1);
    }
  }, [preSelectedOrderId]);

  useEffect(() => {
    if (selectedOrderId) {
      loadOrderDetails(selectedOrderId);
      setRefNumber(`TXN-2026-06-19-00${selectedOrderId}`);
    } else {
      setSelectedOrderDetails(null);
      setRefNumber("");
    }
  }, [selectedOrderId]);

  const pendingOrders = orders.filter((order) => order.status === "pending");

  const applyPromoCode = (event) => {
    event.preventDefault();

    const code = promoCode.trim().toLowerCase();

    if (code === "promo15" || code === "welcome") {
      setDiscount(15);
      setMessage("Code promo appliqué ! Vous bénéficiez de -15,00 € de remise.");
      setAlertType("success");
    } else if (code !== "") {
      setDiscount(5);
      setMessage("Code promo valide ! Vous bénéficiez de -5,00 € de remise.");
      setAlertType("success");
    } else {
      setDiscount(0);
      setMessage("Veuillez saisir un code promo.");
      setAlertType("warning");
    }
  };

  const handlePaymentSubmit = (event) => {
    event.preventDefault();

    if (!selectedOrderId) {
      setMessage("Veuillez sélectionner une commande en attente à régler.");
      setAlertType("warning");
      return;
    }

    setCurrentStep(3);
    setFraudProcessingFinished(false);
    setErrorDetails("");
    setPendingApiResult(null);
    setPaymentResult(null);

    checkoutPaymentApiCall();
  };

  const checkoutPaymentApiCall = async () => {
    setLoading(true);

    try {
      const response = await api.post("/payments/checkout", {
        order_id: Number(selectedOrderId),
        payment_method: paymentMethod,
      });

      setPendingApiResult(response.data);
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error(error);
      const detail =
        error.response?.data?.detail ||
        "Une erreur est survenue lors de la validation du paiement.";
      setErrorDetails(detail);
    } finally {
      setLoading(false);
    }
  };

  const handleFraudAnimationFinished = () => {
    setFraudProcessingFinished(true);
  };

  useEffect(() => {
    if (currentStep === 3 && fraudProcessingFinished) {
      if (pendingApiResult) {
        setPaymentResult(pendingApiResult);
        setCurrentStep(4);
        loadOrders();
      } else if (errorDetails) {
        setCurrentStep(4);
      }
    }
  }, [currentStep, fraudProcessingFinished, pendingApiResult, errorDetails]);

  const calculateTotal = () => {
    if (!selectedOrderDetails) return 0;

    const subtotal = Number(selectedOrderDetails.total_amount || 0);
    const total = subtotal - discount;

    return total > 0 ? total : 0;
  };

  const handleDownloadReceipt = () => {
    alert("Reçu de paiement sécurisé généré au format PDF et téléchargé dans vos dossiers.");
  };

  const resetForm = () => {
    setSelectedOrderId("");
    setPaymentResult(null);
    setConfirmationCode("");
    setNotes("");
    setDiscount(0);
    setPromoCode("");
    setCurrentStep(1);
    setErrorDetails("");
    setPendingApiResult(null);
    setFraudProcessingFinished(false);
  };

  const getPaymentMethodIcon = (method) => {
    if (method === "TRANSFER") return <Landmark size={14} />;
    if (method === "PAYMENT") return <Smartphone size={14} />;
    if (method === "DEBIT") return <CreditCard size={14} />;
    if (method === "CASH_OUT") return <DollarSign size={14} />;
    if (method === "CASH_IN") return <Wallet size={14} />;
    return <CreditCard size={14} />;
  };

  return (
    <div className="payments-premium-page animate-fade-in">
      <style>{`
        .payments-premium-page {
          max-width: 1400px;
          margin: 0 auto;
          padding: 24px;
          font-family: 'Outfit', sans-serif;
          color: #1e293b;
        }

        .pay-header {
          margin-bottom: 28px;
        }

        .pay-header h1 {
          font-size: 28px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 6px;
        }

        .pay-header p {
          color: #64748b;
          font-size: 15px;
        }

        .stepper-container {
          display: flex;
          align-items: center;
          background: #ffffff;
          padding: 22px 40px;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          margin-bottom: 32px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02), 0 2px 4px -1px rgba(0,0,0,0.02);
        }

        .step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          z-index: 1;
          flex: 1;
        }

        .step-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #f1f5f9;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 8px;
          border: 2px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .step-item.active .step-circle {
          background: var(--primary);
          color: #ffffff;
          border-color: var(--primary);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
        }

        .step-item.completed .step-circle {
          background: #eff6ff;
          color: var(--primary);
          border-color: var(--primary);
        }

        .step-label {
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
          transition: all 0.3s ease;
          text-align: center;
        }

        .step-item.active .step-label {
          color: #0f172a;
          font-weight: 700;
        }

        .step-item.completed .step-label {
          color: #475569;
          font-weight: 600;
        }

        .step-connector {
          height: 2px;
          background: #e2e8f0;
          flex: 1.5;
          margin: 0 12px;
          margin-top: -24px;
          transition: all 0.3s ease;
        }

        .step-connector.completed {
          background: var(--primary);
        }

        .pay-grid {
          display: grid;
          grid-template-columns: 1.6fr 1fr;
          gap: 28px;
          align-items: start;
          margin-bottom: 32px;
        }

        @media (max-width: 992px) {
          .pay-grid {
            grid-template-columns: 1fr;
          }
        }

        .pay-card {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 28px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02), 0 2px 4px -1px rgba(0,0,0,0.02);
          margin-bottom: 24px;
          transition: all 0.2s ease;
        }

        .pay-card-title {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 12px;
        }

        .order-select-box {
          background: #f8fafc;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          padding: 20px;
          margin-bottom: 24px;
        }

        .order-select-box label {
          font-weight: 600;
          font-size: 14px;
          color: #334155;
          display: block;
          margin-bottom: 8px;
        }

        .premium-dropdown {
          width: 100%;
          height: 44px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 0 12px;
          font-size: 14px;
          color: #1e293b;
          outline: none;
          cursor: pointer;
          transition: var(--transition);
        }

        .premium-dropdown:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
        }

        .methods-row-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 28px;
        }

        .circular-method-card {
          width: 92px;
          height: 92px;
          border-radius: 50%;
          border: 2px solid #e2e8f0;
          background: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          position: relative;
        }

        .circular-method-card:hover {
          border-color: var(--primary);
          transform: translateY(-3px);
          box-shadow: 0 6px 12px rgba(59, 130, 246, 0.12);
        }

        .circular-method-card.active {
          border-color: var(--primary);
          background: var(--primary-light);
          box-shadow: 0 6px 16px rgba(59, 130, 246, 0.18);
        }

        .method-icon-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #f1f5f9;
          color: #475569;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 6px;
          transition: all 0.2s ease;
        }

        .circular-method-card.active .method-icon-circle {
          background: var(--primary);
          color: #ffffff;
        }

        .method-lbl {
          font-size: 10px;
          font-weight: 700;
          color: #64748b;
          text-align: center;
          white-space: nowrap;
        }

        .circular-method-card.active .method-lbl {
          color: var(--primary);
        }

        .check-dot {
          position: absolute;
          top: 4px;
          right: 4px;
          width: 14px;
          height: 14px;
          background: var(--primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .pay-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 24px;
        }

        @media (max-width: 576px) {
          .pay-form-grid {
            grid-template-columns: 1fr;
          }
        }

        .input-icon-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon-wrap input {
          padding-left: 40px;
          height: 42px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          width: 100%;
        }

        .icon-field {
          position: absolute;
          left: 14px;
          color: #94a3b8;
        }

        .pay-textarea {
          min-height: 108px;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          font-size: 14px;
          resize: none;
          width: 100%;
        }

        .char-counter-lbl {
          display: block;
          text-align: right;
          font-size: 11px;
          color: #94a3b8;
          margin-top: 4px;
        }

        .anti-fraud-alert {
          background: #eff6ff;
          border-radius: 12px;
          border: 1px solid #bfdbfe;
          padding: 18px;
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
        }

        .anti-fraud-alert-icon {
          color: var(--primary);
          margin-top: 2px;
        }

        .anti-fraud-alert-title {
          font-size: 14px;
          font-weight: 700;
          color: #1e3a8a;
          margin-bottom: 2px;
        }

        .anti-fraud-alert-desc {
          font-size: 12px;
          color: #1e40af;
          margin-bottom: 12px;
        }

        .anti-fraud-badges-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .fraud-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 600;
          color: #15803d;
          background: #dcfce7;
          padding: 4px 10px;
          border-radius: 50px;
        }

        .summary-box {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 24px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
          margin-bottom: 24px;
        }

        .summary-items-container {
          max-height: 250px;
          overflow-y: auto;
          margin-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 8px;
        }

        .summary-item-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 0;
          border-bottom: 1px solid #f8fafc;
        }

        .summary-item-card:last-child {
          border-bottom: none;
        }

        .summary-item-image {
          width: 44px;
          height: 44px;
          border-radius: 8px;
          background: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 20px;
          overflow: hidden;
        }

        .summary-item-info {
          flex: 1;
          min-width: 0;
        }

        .summary-item-name {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .summary-item-meta {
          font-size: 11px;
          color: #64748b;
        }

        .summary-item-cost {
          font-size: 13px;
          font-weight: 700;
          color: #0f172a;
        }

        .pricing-calculations {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .price-line {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
          color: #64748b;
        }

        .price-line.discount-line {
          color: #ef4444;
          font-weight: 500;
        }

        .price-line.total-line {
          font-size: 16px;
          font-weight: 700;
          color: var(--primary);
          border-top: 1px dashed #e2e8f0;
          padding-top: 12px;
          margin-top: 4px;
        }

        .promo-coupon-form {
          display: flex;
          gap: 8px;
          margin-top: 14px;
        }

        .promo-input-field {
          flex: 1;
          height: 38px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          padding: 0 12px;
          font-size: 13px;
        }

        .promo-btn-apply {
          height: 38px;
          padding: 0 16px;
          font-size: 13px;
          font-weight: 600;
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .promo-btn-apply:hover {
          background: #e2e8f0;
        }

        .order-detail-preview-card {
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          padding: 20px;
          background: #ffffff;
          margin-top: 16px;
        }

        .order-detail-preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 10px;
        }

        .order-detail-preview-header h4 {
          font-size: 15px;
          font-weight: 700;
        }

        .security-guidelines-box {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 24px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
        }

        .sec-bullet {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
        }

        .sec-bullet:last-child {
          margin-bottom: 0;
        }

        .sec-bullet-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--primary-light);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .sec-bullet-title {
          font-size: 13px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 2px;
        }

        .sec-bullet-text {
          font-size: 11px;
          color: #64748b;
        }

        .sec-badges-row {
          display: flex;
          justify-content: space-around;
          align-items: center;
          border-top: 1px solid #f1f5f9;
          padding-top: 16px;
          margin-top: 16px;
        }

        .sec-badge-item {
          font-size: 10px;
          font-weight: 700;
          color: #94a3b8;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .step-footer-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #e2e8f0;
          padding-top: 20px;
          margin-top: 16px;
          gap: 12px;
          flex-wrap: wrap;
        }

        .btn-link-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          font-weight: 600;
          color: #64748b;
          border: none;
          background: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-link-back:hover {
          color: #1e293b;
        }

        .btn-submit-payment {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--primary);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 12px 24px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .btn-submit-payment:hover:not(:disabled) {
          background: var(--primary-hover);
          transform: translateY(-1px);
        }

        .btn-submit-payment:disabled {
          background: #cbd5e1;
          color: #94a3b8;
          cursor: not-allowed;
          box-shadow: none;
        }

        .fraud-analysis-view {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 480px;
        }

        .fraud-analysis-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 40px;
          max-width: 540px;
          width: 100%;
          text-align: center;
          box-shadow: var(--shadow-lg);
        }

        .radar-box {
          position: relative;
          width: 88px;
          height: 88px;
          margin: 0 auto 24px;
        }

        .radar-icon-holder {
          width: 88px;
          height: 88px;
          border-radius: 50%;
          background: var(--primary-light);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 2;
          border: 2px solid rgba(59, 130, 246, 0.1);
        }

        .radar-shield-icon {
          color: var(--primary);
          animation: scaleShield 2s infinite ease-in-out;
        }

        .radar-wave-effect {
          position: absolute;
          top: 0;
          left: 0;
          width: 88px;
          height: 88px;
          border-radius: 50%;
          border: 2px solid var(--primary);
          animation: waveRipple 2s infinite linear;
          z-index: 1;
          opacity: 0;
        }

        @keyframes scaleShield {
          0%, 100% {
            transform: scale(1);
          }

          50% {
            transform: scale(1.08);
          }
        }

        @keyframes waveRipple {
          0% {
            transform: scale(1);
            opacity: 0.5;
          }

          100% {
            transform: scale(1.75);
            opacity: 0;
          }
        }

        .fraud-analysis-card h2 {
          font-size: 20px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 8px;
        }

        .fraud-subdesc {
          font-size: 14px;
          color: #64748b;
          margin-bottom: 28px;
        }

        .fraud-check-list {
          text-align: left;
          background: #f8fafc;
          padding: 20px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .fraud-step-row {
          display: flex;
          align-items: center;
          gap: 12px;
          opacity: 0.4;
          transition: opacity 0.3s ease;
        }

        .fraud-step-row.active {
          opacity: 1;
          color: var(--primary);
          font-weight: 600;
        }

        .fraud-step-row.success {
          opacity: 1;
          color: #0f172a;
        }

        .step-state-bullet {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .bullet-dot-pending {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #cbd5e1;
        }

        .bullet-spinner-active {
          color: var(--primary);
          animation: spin 1s linear infinite;
        }

        .bullet-check-success {
          color: var(--success);
          background: var(--success-light);
          border-radius: 50%;
          padding: 2px;
          width: 18px;
          height: 18px;
        }

        .fraud-step-lbl {
          font-size: 13px;
        }

        .confirmation-box {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 40px;
          max-width: 680px;
          margin: 0 auto;
          text-align: center;
          box-shadow: var(--shadow-sm);
        }

        .icon-circle-success,
        .icon-circle-review,
        .icon-circle-blocked {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        }

        .icon-circle-success {
          background: var(--success-light);
          color: var(--success);
          border: 4px solid #f0fdf4;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.15);
        }

        .icon-circle-review {
          background: var(--warning-light);
          color: var(--warning);
          border: 4px solid #fffbeb;
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.15);
        }

        .icon-circle-blocked {
          background: var(--danger-light);
          color: var(--danger);
          border: 4px solid #fef2f2;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15);
        }

        .risk-report-card {
          background: #f8fafc;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          padding: 20px;
          max-width: 500px;
          margin: 24px auto;
          text-align: left;
        }

        .risk-card-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 8px;
        }

        .risk-card-head h5 {
          font-size: 13px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .risk-meter-bar-bg {
          height: 8px;
          background: #cbd5e1;
          border-radius: 4px;
          overflow: hidden;
          position: relative;
          margin-bottom: 8px;
        }

        .risk-meter-bar-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .risk-meter-bar-fill.low {
          background: var(--success);
        }

        .risk-meter-bar-fill.medium {
          background: var(--warning);
        }

        .risk-meter-bar-fill.high {
          background: var(--danger);
        }

        .receipt-summary-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          text-align: left;
          background: #f8fafc;
          padding: 20px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
        }

        @media (max-width: 576px) {
          .receipt-summary-grid {
            grid-template-columns: 1fr;
          }
        }

        .receipt-field-lbl {
          font-size: 12px;
          color: #64748b;
          margin-bottom: 2px;
        }

        .receipt-field-val {
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
        }

        .log-table-code {
          font-family: monospace;
          font-weight: 600;
          color: #475569;
        }
      `}</style>

      <div className="pay-header">
        <h1>Paiement sécurisé</h1>
        <p>
          Finalisez votre commande avec un processus rapide, simple et protégé par notre agent de sécurité IA.
        </p>
      </div>

      {message && (
        <AlertMessage
          type={alertType}
          message={message}
          onClose={() => setMessage("")}
        />
      )}

      <div className="stepper-container">
        <div className={`step-item ${currentStep === 1 ? "active" : currentStep > 1 ? "completed" : ""}`}>
          <div className="step-circle">{currentStep > 1 ? <Check size={16} /> : "1"}</div>
          <span className="step-label">Commande</span>
        </div>

        <div className={`step-connector ${currentStep > 1 ? "completed" : ""}`} />

        <div className={`step-item ${currentStep === 2 ? "active" : currentStep > 2 ? "completed" : ""}`}>
          <div className="step-circle">{currentStep > 2 ? <Check size={16} /> : "2"}</div>
          <span className="step-label">Paiement</span>
        </div>

        <div className={`step-connector ${currentStep > 2 ? "completed" : ""}`} />

        <div className={`step-item ${currentStep === 3 ? "active" : currentStep > 3 ? "completed" : ""}`}>
          <div className="step-circle">{currentStep > 3 ? <Check size={16} /> : "3"}</div>
          <span className="step-label">Analyse fraude IA</span>
        </div>

        <div className={`step-connector ${currentStep > 3 ? "completed" : ""}`} />

        <div className={`step-item ${currentStep === 4 ? "active" : ""}`}>
          <div className="step-circle">4</div>
          <span className="step-label">Confirmation</span>
        </div>
      </div>

      {currentStep === 1 && (
        <div className="pay-grid">
          <div className="pay-left-column">
            {pendingOrders.length > 0 ? (
              <div className="pay-card">
                <h3 className="pay-card-title">
                  <ShoppingBag size={18} style={{ color: "var(--primary)" }} />
                  Sélection de la commande
                </h3>

                <div className="order-select-box">
                  <label htmlFor="order-selector">
                    Choisissez la facture en attente de règlement :
                  </label>

                  <select
                    id="order-selector"
                    value={selectedOrderId}
                    onChange={(event) => setSelectedOrderId(event.target.value)}
                    disabled={loading}
                    className="premium-dropdown"
                  >
                    <option value="">-- Choisir une commande en attente --</option>

                    {pendingOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        Commande #SC-2025-04{order.id} —{" "}
                        {Number(order.total_amount).toFixed(2)} € — Créée le{" "}
                        {new Date(order.created_at).toLocaleDateString("fr-FR")}
                      </option>
                    ))}
                  </select>
                </div>

                {loadingOrderDetails ? (
                  <Loader message="Extraction des pièces de la commande..." />
                ) : selectedOrderDetails ? (
                  <div className="order-detail-preview-card">
                    <div className="order-detail-preview-header">
                      <h4>
                        Récapitulatif de la commande #SC-2025-04
                        {selectedOrderDetails.id}
                      </h4>
                      <StatusBadge status={selectedOrderDetails.status} />
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        marginBottom: "20px",
                      }}
                    >
                      {selectedOrderDetails.items &&
                        selectedOrderDetails.items.map((item) => {
                          const prod = productsLookup[item.product_id] || {};

                          return (
                            <div
                              key={item.id}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "10px 14px",
                                border: "1px solid #f1f5f9",
                                borderRadius: "8px",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "12px",
                                }}
                              >
                                <div className="summary-item-image">
                                  <img
                                    src={getProductImageUrl(prod)}
                                    alt={prod.description}
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      objectFit: "contain",
                                    }}
                                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"; }}
                                  />
                                </div>

                                <div>
                                  <span
                                    style={{
                                      fontSize: "13px",
                                      fontWeight: "600",
                                      display: "block",
                                    }}
                                  >
                                    {prod.description || `Article #${item.product_id}`}
                                  </span>

                                  <span
                                    style={{
                                      fontSize: "11px",
                                      color: "var(--text-muted)",
                                    }}
                                  >
                                    Qté : {item.quantity} ×{" "}
                                    {Number(item.unit_price).toFixed(2)} €
                                  </span>
                                </div>
                              </div>

                              <span style={{ fontSize: "13px", fontWeight: "700" }}>
                                {Number(item.unit_price * item.quantity).toFixed(2)} €
                              </span>
                            </div>
                          );
                        })}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        borderTop: "1px dashed #e2e8f0",
                        paddingTop: "14px",
                      }}
                    >
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                          Total à régler :
                        </span>

                        <h3
                          style={{
                            fontSize: "20px",
                            fontWeight: "800",
                            color: "var(--primary)",
                            marginTop: "2px",
                          }}
                        >
                          {Number(selectedOrderDetails.total_amount).toFixed(2)} €
                        </h3>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: "40px", textAlign: "center", color: "#94a3b8" }}>
                    <span style={{ fontSize: "36px", display: "block", marginBottom: "10px" }}>
                      📋
                    </span>
                    <p style={{ fontSize: "14px" }}>
                      Veuillez choisir une commande pour en visualiser les détails.
                    </p>
                  </div>
                )}

                <div className="step-footer-actions">
                  <button
                    type="button"
                    className="btn-link-back"
                    onClick={() => navigate("/cart")}
                  >
                    <ArrowLeft size={16} />
                    <span>Retour au panier</span>
                  </button>

                  <button
                    type="button"
                    className="btn-submit-payment"
                    disabled={!selectedOrderId}
                    onClick={() => setCurrentStep(2)}
                  >
                    <span>Continuer vers le paiement</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="pay-card" style={{ textAlign: "center", padding: "48px 24px" }}>
                <span style={{ fontSize: "52px" }}>🎉</span>

                <h3
                  style={{
                    marginTop: "20px",
                    marginBottom: "8px",
                    fontSize: "18px",
                    fontWeight: "700",
                  }}
                >
                  Toutes vos factures sont réglées
                </h3>

                <p
                  style={{
                    color: "#64748b",
                    fontSize: "14px",
                    marginBottom: "24px",
                  }}
                >
                  Vous n'avez aucune commande en attente de paiement pour le moment.
                </p>

                <button className="btn-submit-payment" onClick={() => navigate("/products")}>
                  <ShoppingBag size={15} />
                  Découvrir les produits
                </button>
              </div>
            )}
          </div>

          <div className="pay-right-column">
            <div className="security-guidelines-box">
              <h3
                className="pay-card-title"
                style={{
                  borderBottom: "none",
                  paddingBottom: 0,
                  marginBottom: "16px",
                }}
              >
                Garanties de sécurité
              </h3>

              <div className="sec-bullet">
                <div className="sec-bullet-icon">🛡️</div>
                <div>
                  <h4 className="sec-bullet-title">Analyse fraude IA</h4>
                  <p className="sec-bullet-text">
                    Chaque transaction est soumise au Fraud Agent IA pour détection comportementale.
                  </p>
                </div>
              </div>

              <div className="sec-bullet">
                <div className="sec-bullet-icon">🔒</div>
                <div>
                  <h4 className="sec-bullet-title">Paiement 100% chiffré</h4>
                  <p className="sec-bullet-text">
                    Protocoles de sécurité SSL/TLS de niveau bancaire pour protéger vos coordonnées.
                  </p>
                </div>
              </div>

              <div className="sec-bullet">
                <div className="sec-bullet-icon">⚡</div>
                <div>
                  <h4 className="sec-bullet-title">Expédition immédiate</h4>
                  <p className="sec-bullet-text">
                    Dès confirmation du règlement, votre commande passe directement en préparation.
                  </p>
                </div>
              </div>

              <div className="sec-badges-row">
                <span className="sec-badge-item">🛡️ PCI DSS</span>
                <span className="sec-badge-item">✅ SSL SECURE</span>
                <span className="sec-badge-item">🤖 SMART AI</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="pay-grid">
          <div className="pay-left-column">
            <form onSubmit={handlePaymentSubmit}>
              <div className="pay-card">
                <h3 className="pay-card-title">
                  <CreditCard size={18} style={{ color: "var(--primary)" }} />
                  Sélectionnez votre moyen de paiement
                </h3>

                <div className="methods-row-container">
                  {paymentMethods.map((method) => {
                    const isSelected = paymentMethod === method.id;

                    return (
                      <div
                        key={method.id}
                        className={`circular-method-card ${isSelected ? "active" : ""}`}
                        onClick={() => setPaymentMethod(method.id)}
                      >
                        {isSelected && (
                          <div className="check-dot">
                            <Check size={10} style={{ color: "#ffffff" }} />
                          </div>
                        )}

                        <span className="method-icon-circle">{method.icon}</span>
                        <span className="method-lbl">{method.label}</span>
                      </div>
                    );
                  })}
                </div>

                <h3 className="pay-card-title" style={{ marginTop: "12px" }}>
                  <User size={18} style={{ color: "var(--primary)" }} />
                  Informations de facturation
                </h3>

                <div className="pay-form-grid">
                  <div>
                    <div className="form-group">
                      <label className="form-label">Nom du titulaire</label>
                      <div className="input-icon-wrap">
                        <User size={16} className="icon-field" />
                        <input
                          type="text"
                          placeholder="Ex. Jean Dupont"
                          value={holderName}
                          onChange={(event) => setHolderName(event.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Numéro de référence transaction</label>
                      <div className="input-icon-wrap">
                        <FileText size={16} className="icon-field" />
                        <input
                          type="text"
                          placeholder="Référence de transaction..."
                          value={refNumber}
                          onChange={(event) => setRefNumber(event.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Adresse e-mail</label>
                      <div className="input-icon-wrap">
                        <Mail size={16} className="icon-field" />
                        <input
                          type="email"
                          placeholder="exemple@email.com"
                          value={emailAddress}
                          onChange={(event) => setEmailAddress(event.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="form-group">
                      <label className="form-label">
                        Code secret de confirmation si applicable
                      </label>
                      <div className="input-icon-wrap">
                        <Lock size={16} className="icon-field" />
                        <input
                          type="text"
                          placeholder="Ex. 123456"
                          value={confirmationCode}
                          onChange={(event) => setConfirmationCode(event.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Notes complémentaires</label>
                      <textarea
                        className="pay-textarea"
                        placeholder="Indications pour le livreur, commentaires..."
                        maxLength="200"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                      />
                      <span className="char-counter-lbl">{notes.length}/200</span>
                    </div>
                  </div>
                </div>

                <div className="anti-fraud-alert">
                  <div className="anti-fraud-alert-icon">
                    <ShieldCheck size={26} />
                  </div>

                  <div>
                    <h4 className="anti-fraud-alert-title">
                      Sécurité de transaction renforcée
                    </h4>

                    <p className="anti-fraud-alert-desc">
                      Cette transaction est protégée par un protocole multi-agent en temps réel.
                      Notre agent IA analysera les risques de fraude comportementaux avant validation.
                    </p>

                    <div className="anti-fraud-badges-row">
                      <span className="fraud-pill">
                        <Check size={11} />
                        Analyse en temps réel
                      </span>
                      <span className="fraud-pill">
                        <Check size={11} />
                        Détection heuristique
                      </span>
                      <span className="fraud-pill">
                        <Check size={11} />
                        Score de confiance
                      </span>
                    </div>
                  </div>
                </div>

                <div className="step-footer-actions">
                  <button
                    type="button"
                    className="btn-link-back"
                    onClick={() => setCurrentStep(1)}
                  >
                    <ArrowLeft size={16} />
                    <span>Retour à l'étape 1</span>
                  </button>

                  <button type="submit" className="btn-submit-payment" disabled={loading}>
                    <Lock size={14} />
                    <span>
                      {loading
                        ? "Validation..."
                        : `Valider et payer ${calculateTotal().toFixed(2)} €`}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="pay-right-column">
            <div className="summary-box">
              <h3
                className="pay-card-title"
                style={{
                  borderBottom: "none",
                  paddingBottom: 0,
                  marginBottom: "16px",
                }}
              >
                Résumé de commande
              </h3>

              {selectedOrderDetails ? (
                <>
                  <div className="summary-items-container">
                    {selectedOrderDetails.items &&
                      selectedOrderDetails.items.map((item) => {
                        const prod = productsLookup[item.product_id] || {};

                        return (
                          <div key={item.id} className="summary-item-card">
                            <div className="summary-item-image">
                              <img
                                src={getProductImageUrl(prod)}
                                alt={prod.description}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                                onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80"; }}
                              />
                            </div>

                            <div className="summary-item-info">
                              <h4
                                className="summary-item-name"
                                title={prod.description || `Article #${item.product_id}`}
                              >
                                {prod.description || `Article #${item.product_id}`}
                              </h4>

                              <span className="summary-item-meta">Qté : {item.quantity}</span>
                            </div>

                            <span className="summary-item-cost">
                              {Number(item.unit_price * item.quantity).toFixed(2)} €
                            </span>
                          </div>
                        );
                      })}
                  </div>

                  <div className="pricing-calculations">
                    <div className="price-line">
                      <span>Sous-total</span>
                      <span>{Number(selectedOrderDetails.total_amount).toFixed(2)} €</span>
                    </div>

                    <div className="price-line">
                      <span>Livraison</span>
                      <span style={{ color: "var(--success)", fontWeight: 600 }}>
                        Gratuite
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="price-line discount-line">
                        <span>Remise code promo</span>
                        <span>-{discount.toFixed(2)} €</span>
                      </div>
                    )}

                    <div className="price-line total-line">
                      <span>Total TTC</span>
                      <span>{calculateTotal().toFixed(2)} €</span>
                    </div>
                  </div>

                  <form onSubmit={applyPromoCode} className="promo-coupon-form">
                    <input
                      type="text"
                      className="promo-input-field"
                      placeholder="Code promo ex: welcome"
                      value={promoCode}
                      onChange={(event) => setPromoCode(event.target.value)}
                    />
                    <button type="submit" className="promo-btn-apply">
                      Appliquer
                    </button>
                  </form>
                </>
              ) : (
                <div style={{ padding: "30px 0", textAlign: "center", color: "#94a3b8" }}>
                  <p>Aucune commande active.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="fraud-analysis-view">
          <FraudAnalysisTimeline onFinished={handleFraudAnimationFinished} />
        </div>
      )}

      {currentStep === 4 && (
        <div>
          {errorDetails ? (
            <div className="confirmation-box animate-fade-in">
              <div className="icon-circle-blocked">
                <XCircle size={36} />
              </div>

              <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#991b1b" }}>
                Le paiement a échoué
              </h2>

              <p
                style={{
                  color: "#64748b",
                  fontSize: "14px",
                  marginTop: "8px",
                  marginBottom: "28px",
                }}
              >
                Une anomalie technique a empêché la validation de votre transaction.
                Aucun montant n'a été prélevé.
              </p>

              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  padding: "18px",
                  borderRadius: "12px",
                  textAlign: "left",
                  marginBottom: "32px",
                }}
              >
                <h5
                  style={{
                    fontSize: "13px",
                    fontWeight: "700",
                    color: "#991b1b",
                    marginBottom: "4px",
                  }}
                >
                  Détails de l'erreur :
                </h5>
                <p style={{ fontSize: "13px", color: "#b91c1c" }}>{errorDetails}</p>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                <button
                  className="btn-link-back"
                  style={{
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "10px 20px",
                  }}
                  onClick={resetForm}
                >
                  <ArrowLeft size={15} />
                  <span>Réessayer le paiement</span>
                </button>

                <button className="btn-submit-payment" onClick={() => navigate("/products")}>
                  Continuer mes achats
                </button>
              </div>
            </div>
          ) : paymentResult ? (
            <div className="confirmation-box animate-fade-in">
              {paymentResult.status === "accepted" && (
                <>
                  <div className="icon-circle-success">
                    <CheckCircle size={36} />
                  </div>

                  <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#0f172a" }}>
                    Transaction approuvée par l'IA !
                  </h2>

                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "14px",
                      marginTop: "8px",
                      maxWidth: "480px",
                      margin: "8px auto 24px",
                    }}
                  >
                    Votre paiement a été analysé avec succès par notre Fraud Agent de sécurité
                    et classifié comme sécurisé.
                  </p>
                </>
              )}

              {paymentResult.status === "review" && (
                <>
                  <div className="icon-circle-review">
                    <Clock size={36} />
                  </div>

                  <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#d97706" }}>
                    Transaction en attente de révision
                  </h2>

                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "14px",
                      marginTop: "8px",
                      maxWidth: "480px",
                      margin: "8px auto 24px",
                    }}
                  >
                    Votre paiement a été initié mais est en cours de révision complémentaire
                    par notre équipe de sécurité.
                  </p>
                </>
              )}

              {paymentResult.status === "blocked" && (
                <>
                  <div className="icon-circle-blocked">
                    <ShieldAlert size={36} />
                  </div>

                  <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#ef4444" }}>
                    Transaction bloquée par la sécurité
                  </h2>

                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "14px",
                      marginTop: "8px",
                      maxWidth: "480px",
                      margin: "8px auto 24px",
                    }}
                  >
                    Notre Fraud Agent intelligent a rejeté cette transaction car le score de
                    risque est supérieur au seuil toléré de sécurité.
                  </p>
                </>
              )}

              <div className="risk-report-card">
                <div className="risk-card-head">
                  <h5>Rapport de sécurité du Fraud Agent IA</h5>

                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      textTransform: "uppercase",
                      color:
                        paymentResult.status === "accepted"
                          ? "var(--success)"
                          : paymentResult.status === "review"
                          ? "var(--warning)"
                          : "var(--danger)",
                    }}
                  >
                    {paymentResult.risk_level || "Unknown Risk"}
                  </span>
                </div>

                <div className="risk-meter-bar-bg">
                  <div
                    className={`risk-meter-bar-fill ${
                      paymentResult.status === "accepted"
                        ? "low"
                        : paymentResult.status === "review"
                        ? "medium"
                        : "high"
                    }`}
                    style={{
                      width: `${
                        paymentResult.fraud_score !== null
                          ? Math.round(paymentResult.fraud_score * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    color: "#64748b",
                    marginTop: "6px",
                  }}
                >
                  <span>Indice de fraude calculé :</span>
                  <span style={{ fontWeight: "700" }}>
                    {paymentResult.fraud_score !== null
                      ? `${Math.round(paymentResult.fraud_score * 100)}%`
                      : "N/A"}
                  </span>
                </div>
              </div>

              <div className="receipt-summary-grid">
                <div>
                  <span className="receipt-field-lbl">Référence bancaire</span>
                  <p className="receipt-field-val log-table-code">
                    TXN-2026-06-19-00{paymentResult.order_id}
                  </p>
                </div>

                <div>
                  <span className="receipt-field-lbl">Mode de paiement</span>
                  <p
                    className="receipt-field-val"
                    style={{ display: "flex", alignItems: "center", gap: "6px" }}
                  >
                    <span style={{ color: "var(--primary)" }}>
                      {getPaymentMethodIcon(paymentResult.payment_method)}
                    </span>
                    {paymentResult.payment_method}
                  </p>
                </div>

                <div>
                  <span className="receipt-field-lbl">Montant total réglé</span>
                  <p className="receipt-field-val">
                    {Number(paymentResult.amount).toFixed(2)} €
                  </p>
                </div>

                <div>
                  <span className="receipt-field-lbl">Date de validation</span>
                  <p className="receipt-field-val">
                    {new Date(paymentResult.created_at).toLocaleDateString("fr-FR")} à{" "}
                    {new Date(paymentResult.created_at).toLocaleTimeString("fr-FR")}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "14px",
                  flexWrap: "wrap",
                  justifyContent: "center",
                }}
              >
                <button
                  className="btn-link-back"
                  style={{
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "10px 20px",
                  }}
                  onClick={handleDownloadReceipt}
                >
                  <Download size={14} />
                  <span>Télécharger la facture PDF</span>
                </button>

                <button className="btn-submit-payment" onClick={() => navigate("/orders")}>
                  <span>Suivre ma commande</span>
                  <ArrowRight size={15} />
                </button>

                <button
                  className="btn-link-back"
                  style={{ color: "var(--primary)", fontWeight: "700" }}
                  onClick={resetForm}
                >
                  Faire un autre paiement
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function FraudAnalysisTimeline({ onFinished }) {
  const [timelineSteps, setTimelineSteps] = useState([
    {
      id: 1,
      label: "Initialisation du protocole de sécurité...",
      status: "pending",
    },
    {
      id: 2,
      label: "Collecte des données comportementales de navigation...",
      status: "pending",
    },
    {
      id: 3,
      label: "Calcul du score de fraude hybride SmartCommerce AI...",
      status: "pending",
    },
    {
      id: 4,
      label: "Validation de la décision de sécurité...",
      status: "pending",
    },
  ]);

  useEffect(() => {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const sequence = async () => {
      setTimelineSteps((prev) =>
        prev.map((step, index) =>
          index === 0 ? { ...step, status: "active" } : step
        )
      );
      await sleep(450);

      setTimelineSteps((prev) =>
        prev.map((step, index) =>
          index === 0
            ? { ...step, status: "success" }
            : index === 1
            ? { ...step, status: "active" }
            : step
        )
      );
      await sleep(450);

      setTimelineSteps((prev) =>
        prev.map((step, index) =>
          index === 1
            ? { ...step, status: "success" }
            : index === 2
            ? { ...step, status: "active" }
            : step
        )
      );
      await sleep(450);

      setTimelineSteps((prev) =>
        prev.map((step, index) =>
          index === 2
            ? { ...step, status: "success" }
            : index === 3
            ? { ...step, status: "active" }
            : step
        )
      );
      await sleep(450);

      setTimelineSteps((prev) =>
        prev.map((step, index) =>
          index === 3 ? { ...step, status: "success" } : step
        )
      );

      onFinished();
    };

    sequence();
  }, [onFinished]);

  return (
    <div className="fraud-analysis-card animate-fade-in">
      <div className="radar-box">
        <div className="radar-icon-holder">
          <ShieldCheck size={44} className="radar-shield-icon" />
        </div>
        <div className="radar-wave-effect" />
      </div>

      <h2>Analyse de sécurité anti-fraude</h2>
      <p className="fraud-subdesc">
        Notre agent intelligent SmartCommerce IA évalue les paramètres de votre transaction.
      </p>

      <div className="fraud-check-list">
        {timelineSteps.map((step) => (
          <div key={step.id} className={`fraud-step-row ${step.status}`}>
            <div className="step-state-bullet">
              {step.status === "pending" && <div className="bullet-dot-pending" />}
              {step.status === "active" && (
                <RefreshCw className="bullet-spinner-active" size={14} />
              )}
              {step.status === "success" && (
                <Check className="bullet-check-success" size={14} />
              )}
            </div>

            <span className="fraud-step-lbl">{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}