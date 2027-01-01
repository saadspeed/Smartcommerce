import React, { useEffect, useState } from "react";
import api from "../../api/api";
import {
  Database,
  RefreshCw,
  Download,
  CheckCircle2,
  AlertTriangle,
  Brain,
  ShieldAlert,
  Search,
  Users,
  Activity,
  FileSpreadsheet,
  Clock,
  FolderOpen
} from "lucide-react";

export default function MLTrainingData() {
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [error, setError] = useState("");

  const generateCSVs = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/admin/ml-data/generate-csv");
      setLastResult(response.data);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la génération des CSV ML.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateCSVs();
  }, []);

  const data = lastResult?.data || {};
  const exportsData = data?.exports || {};

  const datasets = [
    {
      key: "recommendation",
      title: "Recommendation Dataset",
      description: "Interactions client-produit pour le réentraînement du modèle de recommandation.",
      icon: <Brain size={24} />,
      fileName: "recommendation_training_interactions.csv",
      color: "#2563eb"
    },
    {
      key: "fraud",
      title: "Fraud Dataset",
      description: "Paiements, scores fraude et labels proxy pour le modèle de détection de fraude.",
      icon: <ShieldAlert size={24} />,
      fileName: "fraud_training_payments.csv",
      color: "#dc2626"
    },
    {
      key: "churn",
      title: "Churn Dataset",
      description: "Features client actualisées pour le modèle de prédiction churn.",
      icon: <Users size={24} />,
      fileName: "churn_training_customer_features.csv",
      color: "#7c3aed"
    },
    {
      key: "nlp",
      title: "NLP Product Catalog",
      description: "Catalogue produit mis à jour pour réindexer le moteur NLP / FAISS.",
      icon: <Search size={24} />,
      fileName: "nlp_product_catalog.csv",
      color: "#059669"
    },
    {
      key: "pipeline_events",
      title: "Pipeline Events Dataset",
      description: "Événements Kafka consommés pour l’analyse comportementale et les futures features temps réel.",
      icon: <Activity size={24} />,
      fileName: "pipeline_events_training.csv",
      color: "#ea580c"
    }
  ];

  const totalRows = datasets.reduce((sum, dataset) => {
    return sum + Number(exportsData?.[dataset.key]?.rows || 0);
  }, 0);

  const generatedCount = datasets.filter((dataset) => {
    return exportsData?.[dataset.key]?.status === "generated";
  }).length;

  const getStatusBadge = (status) => {
    if (status === "generated") {
      return (
        <span style={styles.successBadge}>
          <CheckCircle2 size={14} />
          Generated
        </span>
      );
    }

    if (status === "empty") {
      return (
        <span style={styles.warningBadge}>
          <AlertTriangle size={14} />
          Empty
        </span>
      );
    }

    return (
      <span style={styles.neutralBadge}>
        Pending
      </span>
    );
  };

  const getShortPath = (path) => {
    if (!path) return "-";

    const parts = path.split("\\");
    return parts.slice(-3).join("\\");
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.badge}>
            <Database size={16} />
            ML Dataset Export
          </div>

          <h1 style={styles.title}>ML Training Data</h1>

          <p style={styles.subtitle}>
            Génération automatique des fichiers CSV utilisés pour le futur réentraînement
            des modèles de recommandation, fraude, churn, NLP et analyse d’événements.
          </p>
        </div>

        <button
          style={styles.generateButton}
          onClick={generateCSVs}
          disabled={loading}
        >
          <RefreshCw size={18} className={loading ? "spin" : ""} />
          {loading ? "Génération..." : "Generate CSVs"}
        </button>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <AlertTriangle size={20} />
          {error}
        </div>
      )}

      <div style={styles.kpiGrid}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <FileSpreadsheet size={24} />
          </div>
          <div>
            <span style={styles.kpiLabel}>Generated Datasets</span>
            <h2 style={styles.kpiValue}>{generatedCount}/5</h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Database size={24} />
          </div>
          <div>
            <span style={styles.kpiLabel}>Total Rows</span>
            <h2 style={styles.kpiValue}>{totalRows.toLocaleString("fr-FR")}</h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Clock size={24} />
          </div>
          <div>
            <span style={styles.kpiLabel}>Generated At</span>
            <h2 style={styles.kpiSmallValue}>
              {data?.generated_at
                ? new Date(data.generated_at).toLocaleString("fr-FR")
                : "-"}
            </h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <FolderOpen size={24} />
          </div>
          <div>
            <span style={styles.kpiLabel}>Export Status</span>
            <h2 style={styles.kpiValue}>
              {lastResult?.status === "success" ? "Ready" : "Pending"}
            </h2>
          </div>
        </div>
      </div>

      <div style={styles.pipelineBox}>
        <div>
          <h3 style={styles.pipelineTitle}>Automated ML Data Pipeline</h3>
          <p style={styles.pipelineText}>
            Cette page prépare le réentraînement futur des modèles. Les nouvelles données
            générées par la plateforme sont transformées en fichiers CSV exploitables par
            les modèles IA.
          </p>
        </div>

        <div style={styles.flow}>
          <span>React</span>
          <b>→</b>
          <span>FastAPI</span>
          <b>→</b>
          <span>PostgreSQL</span>
          <b>→</b>
          <span>Kafka</span>
          <b>→</b>
          <span>Airflow</span>
          <b>→</b>
          <span>CSV ML</span>
        </div>
      </div>

      <div style={styles.datasetGrid}>
        {datasets.map((dataset) => {
          const info = exportsData?.[dataset.key] || {};

          return (
            <div key={dataset.key} style={styles.datasetCard}>
              <div style={styles.datasetHeader}>
                <div
                  style={{
                    ...styles.datasetIcon,
                    background: `${dataset.color}18`,
                    color: dataset.color
                  }}
                >
                  {dataset.icon}
                </div>

                <div>
                  <h3 style={styles.datasetTitle}>{dataset.title}</h3>
                  <p style={styles.datasetDesc}>{dataset.description}</p>
                </div>
              </div>

              <div style={styles.datasetStats}>
                <div>
                  <span style={styles.statLabel}>Rows</span>
                  <strong style={styles.statValue}>
                    {Number(info.rows || 0).toLocaleString("fr-FR")}
                  </strong>
                </div>

                <div>
                  <span style={styles.statLabel}>Status</span>
                  {getStatusBadge(info.status)}
                </div>
              </div>

              <div style={styles.fileBox}>
                <div>
                  <span style={styles.fileLabel}>File</span>
                  <p style={styles.fileName}>{dataset.fileName}</p>
                </div>

                <Download size={18} />
              </div>

              <div style={styles.pathBox}>
                <span style={styles.fileLabel}>Path</span>
                <p style={styles.pathText}>{getShortPath(info.file_path)}</p>
              </div>
            </div>
          );
        })}
      </div>

      {data?.summary && (
        <div style={styles.summaryCard}>
          <div>
            <h3 style={styles.summaryTitle}>Export Summary</h3>
            <p style={styles.summaryText}>
              Un fichier récapitulatif est également généré pour tracer tous les exports ML.
            </p>
          </div>

          <div style={styles.summaryInfo}>
            <span>{data.summary.rows} datasets</span>
            <span>{getShortPath(data.summary.file_path)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: "34px",
    minHeight: "100vh",
    background: "#f8fafc",
    color: "#0f172a"
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "24px",
    marginBottom: "28px"
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px 14px",
    borderRadius: "999px",
    background: "#dbeafe",
    color: "#1d4ed8",
    fontWeight: 900,
    marginBottom: "14px"
  },
  title: {
    fontSize: "38px",
    margin: 0,
    fontWeight: 950
  },
  subtitle: {
    color: "#64748b",
    maxWidth: "820px",
    lineHeight: 1.7,
    fontSize: "16px"
  },
  generateButton: {
    border: "none",
    background: "#2563eb",
    color: "white",
    padding: "15px 22px",
    borderRadius: "14px",
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    fontWeight: 900,
    cursor: "pointer",
    boxShadow: "0 12px 25px rgba(37, 99, 235, 0.28)"
  },
  errorBox: {
    background: "#fef2f2",
    color: "#b91c1c",
    border: "1px solid #fecaca",
    padding: "16px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "22px",
    fontWeight: 800
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "24px"
  },
  kpiCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    padding: "22px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  kpiIcon: {
    width: "52px",
    height: "52px",
    borderRadius: "16px",
    background: "#eff6ff",
    color: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  kpiLabel: {
    color: "#64748b",
    fontWeight: 900,
    textTransform: "uppercase",
    fontSize: "12px"
  },
  kpiValue: {
    margin: "5px 0 0",
    fontSize: "30px",
    fontWeight: 950
  },
  kpiSmallValue: {
    margin: "5px 0 0",
    fontSize: "17px",
    fontWeight: 900
  },
  pipelineBox: {
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    color: "white",
    borderRadius: "22px",
    padding: "26px",
    marginBottom: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "24px",
    boxShadow: "0 16px 35px rgba(15, 23, 42, 0.25)"
  },
  pipelineTitle: {
    margin: 0,
    fontSize: "22px"
  },
  pipelineText: {
    color: "#cbd5e1",
    maxWidth: "780px",
    lineHeight: 1.7
  },
  flow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    justifyContent: "flex-end"
  },
  datasetGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "22px"
  },
  datasetCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "22px",
    padding: "24px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  datasetHeader: {
    display: "flex",
    gap: "16px",
    marginBottom: "22px"
  },
  datasetIcon: {
    width: "54px",
    height: "54px",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0
  },
  datasetTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 950
  },
  datasetDesc: {
    margin: "7px 0 0",
    color: "#64748b",
    lineHeight: 1.6
  },
  datasetStats: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "18px"
  },
  statLabel: {
    display: "block",
    color: "#64748b",
    fontSize: "12px",
    fontWeight: 900,
    textTransform: "uppercase",
    marginBottom: "6px"
  },
  statValue: {
    fontSize: "24px"
  },
  successBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    color: "#047857",
    background: "#d1fae5",
    padding: "7px 10px",
    borderRadius: "999px",
    fontWeight: 900,
    fontSize: "12px"
  },
  warningBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    color: "#92400e",
    background: "#fef3c7",
    padding: "7px 10px",
    borderRadius: "999px",
    fontWeight: 900,
    fontSize: "12px"
  },
  neutralBadge: {
    color: "#475569",
    background: "#f1f5f9",
    padding: "7px 10px",
    borderRadius: "999px",
    fontWeight: 900,
    fontSize: "12px"
  },
  fileBox: {
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    padding: "14px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    background: "#f8fafc"
  },
  fileLabel: {
    color: "#64748b",
    fontSize: "12px",
    fontWeight: 900,
    textTransform: "uppercase"
  },
  fileName: {
    margin: "4px 0 0",
    fontWeight: 900
  },
  pathBox: {
    background: "#f8fafc",
    border: "1px dashed #cbd5e1",
    borderRadius: "16px",
    padding: "14px"
  },
  pathText: {
    margin: "4px 0 0",
    color: "#475569",
    wordBreak: "break-all",
    fontSize: "13px"
  },
  summaryCard: {
    marginTop: "22px",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "22px",
    padding: "24px",
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  summaryTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: 950
  },
  summaryText: {
    color: "#64748b",
    marginBottom: 0
  },
  summaryInfo: {
    textAlign: "right",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    fontWeight: 800,
    color: "#334155"
  }
};