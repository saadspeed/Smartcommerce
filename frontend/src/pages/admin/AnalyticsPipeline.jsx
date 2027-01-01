import React, { useEffect, useState } from "react";
import api from "../../api/api";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Database,
  Play,
  RefreshCw,
  Server,
  Users,
  Zap
} from "lucide-react";

export default function AnalyticsPipeline() {
  const [summary, setSummary] = useState(null);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadSummary = async () => {
    const response = await api.get("/admin/pipeline/analytics-summary");
    setSummary(response.data);
  };

  const loadRuns = async () => {
    const response = await api.get("/admin/pipeline/runs");
    setRuns(response.data);
  };

  const loadAll = async () => {
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      await loadSummary();
      await loadRuns();
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement du pipeline analytics.");
    } finally {
      setLoading(false);
    }
  };

  const runPipeline = async () => {
    setRunning(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await api.post("/admin/pipeline/run-analytics");

      setSuccessMessage(
        response.data?.message || "Pipeline analytics exécuté avec succès."
      );

      await loadSummary();
      await loadRuns();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'exécution du pipeline analytics.");
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const formatDate = (value) => {
    if (!value) return "-";

    try {
      return new Date(value).toLocaleString("fr-FR", {
        dateStyle: "short",
        timeStyle: "medium"
      });
    } catch {
      return value;
    }
  };

  const formatJson = (value) => {
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "success") {
      return {
        background: "#dcfce7",
        color: "#166534",
        border: "1px solid #bbf7d0"
      };
    }

    if (status === "failed") {
      return {
        background: "#fee2e2",
        color: "#991b1b",
        border: "1px solid #fecaca"
      };
    }

    return {
      background: "#f1f5f9",
      color: "#334155",
      border: "1px solid #e2e8f0"
    };
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.loadingCard}>
          <RefreshCw size={30} />
          <h3>Chargement Analytics Pipeline...</h3>
          <p>Récupération des tables analytics et des exécutions Airflow.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.badge}>
            <Zap size={16} />
            Airflow Orchestration & Analytics Batch
          </div>

          <h1 style={styles.title}>Analytics Pipeline</h1>

          <p style={styles.subtitle}>
            Supervision du pipeline batch qui transforme les événements Kafka consommés
            en tables analytics exploitables par les dashboards et SmartBI.
          </p>
        </div>

        <div style={styles.headerActions}>
          <button style={styles.refreshButton} onClick={loadAll}>
            <RefreshCw size={18} />
            Actualiser
          </button>

          <button style={styles.runButton} onClick={runPipeline} disabled={running}>
            {running ? <RefreshCw size={18} /> : <Play size={18} />}
            {running ? "Exécution..." : "Run Pipeline"}
          </button>
        </div>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {successMessage && (
        <div style={styles.successBox}>
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      <div style={styles.kpiGrid}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Database size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Source Events</p>
            <h2 style={styles.kpiValue}>
              {summary?.kpis?.total_source_events || 0}
            </h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Activity size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Pipeline Runs</p>
            <h2 style={styles.kpiValue}>
              {summary?.kpis?.total_pipeline_runs || 0}
            </h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Server size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Topics Count</p>
            <h2 style={styles.kpiValue}>
              {summary?.kpis?.topics_count || 0}
            </h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Users size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Active Customers</p>
            <h2 style={styles.kpiValue}>
              {summary?.kpis?.active_customers_count || 0}
            </h2>
          </div>
        </div>
      </div>

      <div style={styles.pipelinePanel}>
        <div>
          <div style={styles.pipelineBadge}>
            <Clock size={16} />
            Automated Orchestration
          </div>

          <h2 style={styles.pipelineTitle}>
            Kafka Consumed Events → Analytics Tables → Dashboards
          </h2>

          <p style={styles.pipelineText}>
            Airflow déclenche automatiquement le batch analytics. Le job lit les événements
            consommés depuis Kafka, recalcule les résumés par topic, par type, par client,
            met à jour les offsets, puis enregistre chaque exécution dans pipeline_run_logs.
          </p>
        </div>

        <div style={styles.lastRunBox}>
          <span>Last Successful Run</span>
          <strong>{formatDate(summary?.kpis?.last_successful_run)}</strong>
        </div>
      </div>

      <div style={styles.mainGrid}>
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Topic Summary</h2>
              <p style={styles.panelSubtitle}>
                Répartition des événements consommés par topic Kafka.
              </p>
            </div>
            <BarChart3 size={20} />
          </div>

          <div style={styles.list}>
            {summary?.topic_summary?.map((item) => (
              <div key={item.kafka_topic} style={styles.summaryRow}>
                <div>
                  <strong>{item.kafka_topic}</strong>
                  <small>
                    {formatDate(item.first_consumed_at)} → {formatDate(item.last_consumed_at)}
                  </small>
                </div>

                <div style={styles.summaryRight}>
                  <div style={styles.progressTrack}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${Math.min(item.percentage || 0, 100)}%`
                      }}
                    />
                  </div>
                  <span>{item.events_count}</span>
                  <small>{item.percentage}%</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Latest Offsets</h2>
              <p style={styles.panelSubtitle}>
                Dernier offset traité par le batch analytics.
              </p>
            </div>
            <Clock size={20} />
          </div>

          <div style={styles.list}>
            {summary?.latest_offsets?.map((item) => (
              <div key={item.kafka_topic} style={styles.offsetRow}>
                <div>
                  <strong>{item.kafka_topic}</strong>
                  <small>{item.latest_event_type}</small>
                </div>

                <div style={styles.offsetRight}>
                  <span>Partition {item.kafka_partition}</span>
                  <strong>Offset {item.latest_offset}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.mainGrid}>
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Event Type Summary</h2>
              <p style={styles.panelSubtitle}>
                Résumé des types d’événements analysés.
              </p>
            </div>
            <Activity size={20} />
          </div>

          <div style={styles.list}>
            {summary?.type_summary?.map((item) => (
              <div key={`${item.event_type}-${item.event_topic}`} style={styles.offsetRow}>
                <div>
                  <strong>{item.event_type}</strong>
                  <small>{item.event_topic}</small>
                </div>

                <strong>{item.events_count}</strong>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Customer Activity</h2>
              <p style={styles.panelSubtitle}>
                Activité client issue des événements Kafka consommés.
              </p>
            </div>
            <Users size={20} />
          </div>

          <div style={styles.list}>
            {summary?.customer_activity?.length > 0 ? (
              summary.customer_activity.map((item) => (
                <div key={item.customer_id} style={styles.customerCard}>
                  <div>
                    <strong>Customer {item.customer_id}</strong>
                    <small>User ID: {item.user_id}</small>
                  </div>

                  <div style={styles.customerMetrics}>
                    <span>Total: {item.total_events}</span>
                    <span>User: {item.user_events}</span>
                    <span>Cart: {item.cart_events}</span>
                    <span>Product: {item.product_events}</span>
                  </div>
                </div>
              ))
            ) : (
              <p style={styles.emptyText}>Aucune activité client détectée.</p>
            )}
          </div>
        </div>
      </div>

      <div style={styles.tablePanel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>Pipeline Runs History</h2>
            <p style={styles.panelSubtitle}>
              Historique des exécutions lancées manuellement, par route interne ou par Airflow.
            </p>
          </div>
          <Clock size={20} />
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Run ID</th>
                <th style={styles.th}>Job</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Source</th>
                <th style={styles.th}>Events</th>
                <th style={styles.th}>Started</th>
                <th style={styles.th}>Finished</th>
                <th style={styles.th}>Duration</th>
                <th style={styles.th}>Targets</th>
              </tr>
            </thead>

            <tbody>
              {runs.length === 0 ? (
                <tr>
                  <td colSpan="9" style={styles.emptyCell}>
                    Aucune exécution trouvée.
                  </td>
                </tr>
              ) : (
                runs.map((run) => (
                  <tr key={run.id} style={styles.tr}>
                    <td style={styles.td}>#{run.id}</td>
                    <td style={styles.td}>{run.job_name}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.statusBadge, ...getStatusStyle(run.status) }}>
                        {run.status}
                      </span>
                    </td>
                    <td style={styles.td}>{run.source_table}</td>
                    <td style={styles.td}>{run.total_source_events}</td>
                    <td style={styles.td}>{formatDate(run.started_at)}</td>
                    <td style={styles.td}>{formatDate(run.finished_at)}</td>
                    <td style={styles.td}>
                      {run.duration_seconds ? `${run.duration_seconds.toFixed(3)}s` : "-"}
                    </td>
                    <td style={styles.td}>
                      <details>
                        <summary style={styles.summary}>Voir tables</summary>
                        <pre style={styles.pre}>
                          {formatJson(run.target_tables)}
                        </pre>
                      </details>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    padding: "32px",
    background: "#f8fafc",
    minHeight: "100vh",
    color: "#0f172a"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: "24px",
    alignItems: "flex-start",
    marginBottom: "24px"
  },
  headerActions: {
    display: "flex",
    gap: "12px"
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "#e0f2fe",
    color: "#0369a1",
    fontWeight: 800,
    fontSize: "13px",
    marginBottom: "12px"
  },
  title: {
    fontSize: "36px",
    margin: 0,
    fontWeight: 900
  },
  subtitle: {
    color: "#64748b",
    fontSize: "15px",
    marginTop: "8px",
    maxWidth: "880px"
  },
  refreshButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "none",
    background: "#2563eb",
    color: "white",
    padding: "12px 18px",
    borderRadius: "14px",
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 10px 24px rgba(37, 99, 235, 0.25)"
  },
  runButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "none",
    background: "#16a34a",
    color: "white",
    padding: "12px 18px",
    borderRadius: "14px",
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 10px 24px rgba(22, 163, 74, 0.25)"
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "14px 16px",
    background: "#fef2f2",
    color: "#b91c1c",
    border: "1px solid #fecaca",
    borderRadius: "14px",
    marginBottom: "18px",
    fontWeight: 700
  },
  successBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "14px 16px",
    background: "#f0fdf4",
    color: "#166534",
    border: "1px solid #bbf7d0",
    borderRadius: "14px",
    marginBottom: "18px",
    fontWeight: 700
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "22px"
  },
  kpiCard: {
    display: "flex",
    gap: "14px",
    alignItems: "center",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "18px",
    padding: "20px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  kpiIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eff6ff",
    color: "#2563eb"
  },
  kpiLabel: {
    margin: 0,
    fontSize: "13px",
    color: "#64748b",
    fontWeight: 700
  },
  kpiValue: {
    margin: "4px 0 0",
    fontSize: "28px",
    fontWeight: 900
  },
  pipelinePanel: {
    display: "flex",
    justifyContent: "space-between",
    gap: "28px",
    alignItems: "center",
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    color: "white",
    borderRadius: "24px",
    padding: "28px",
    marginBottom: "22px",
    boxShadow: "0 20px 45px rgba(15, 23, 42, 0.25)"
  },
  pipelineBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "rgba(59, 130, 246, 0.18)",
    color: "#93c5fd",
    fontWeight: 800,
    fontSize: "13px",
    marginBottom: "12px"
  },
  pipelineTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: 900
  },
  pipelineText: {
    color: "#cbd5e1",
    marginTop: "8px",
    maxWidth: "820px",
    lineHeight: 1.6
  },
  lastRunBox: {
    minWidth: "250px",
    padding: "18px",
    borderRadius: "18px",
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "22px",
    marginBottom: "22px"
  },
  panel: {
    background: "white",
    borderRadius: "20px",
    border: "1px solid #e2e8f0",
    padding: "22px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "18px"
  },
  panelTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 900
  },
  panelSubtitle: {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "14px"
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    alignItems: "center",
    padding: "12px",
    borderRadius: "14px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0"
  },
  summaryRight: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: "240px"
  },
  progressTrack: {
    flex: 1,
    height: "8px",
    background: "#e2e8f0",
    borderRadius: "999px",
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    background: "#2563eb"
  },
  offsetRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "14px",
    alignItems: "center",
    padding: "12px",
    borderRadius: "14px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0"
  },
  offsetRight: {
    display: "flex",
    gap: "12px",
    alignItems: "center"
  },
  customerCard: {
    display: "flex",
    justifyContent: "space-between",
    gap: "14px",
    alignItems: "center",
    padding: "12px",
    borderRadius: "14px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0"
  },
  customerMetrics: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap"
  },
  tablePanel: {
    background: "white",
    borderRadius: "20px",
    border: "1px solid #e2e8f0",
    padding: "22px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  tableWrapper: {
    overflowX: "auto"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "14px"
  },
  th: {
    textAlign: "left",
    padding: "14px",
    borderBottom: "1px solid #e2e8f0",
    color: "#475569",
    fontWeight: 900,
    whiteSpace: "nowrap"
  },
  tr: {
    borderBottom: "1px solid #f1f5f9"
  },
  td: {
    padding: "14px",
    verticalAlign: "top",
    color: "#334155",
    whiteSpace: "nowrap"
  },
  statusBadge: {
    display: "inline-flex",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 900
  },
  summary: {
    cursor: "pointer",
    fontWeight: 800,
    color: "#2563eb"
  },
  pre: {
    maxWidth: "440px",
    maxHeight: "240px",
    overflow: "auto",
    background: "#0f172a",
    color: "#e2e8f0",
    borderRadius: "12px",
    padding: "12px",
    fontSize: "12px",
    marginTop: "8px"
  },
  emptyCell: {
    textAlign: "center",
    padding: "34px",
    color: "#64748b",
    fontWeight: 700
  },
  emptyText: {
    color: "#64748b",
    fontWeight: 700
  },
  loadingCard: {
    width: "420px",
    margin: "120px auto",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    padding: "30px",
    textAlign: "center",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  }
};