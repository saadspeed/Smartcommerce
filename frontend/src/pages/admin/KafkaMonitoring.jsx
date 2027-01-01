import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/api";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Database,
  Filter,
  RadioTower,
  RefreshCw,
  Search,
  Server,
  User,
  X,
  Zap
} from "lucide-react";

export default function KafkaMonitoring() {
  const [summary, setSummary] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    kafka_topic: "",
    event_type: "",
    event_topic: "",
    user_id: "",
    customer_id: "",
    product_id: "",
    order_id: "",
    payment_id: "",
    limit: 100
  });

  const kafkaTopics = useMemo(() => {
    if (!summary?.events_by_kafka_topic) return [];
    return summary.events_by_kafka_topic.map((item) => item.kafka_topic);
  }, [summary]);

  const eventTypes = useMemo(() => {
    if (!summary?.events_by_type) return [];
    return summary.events_by_type.map((item) => item.event_type);
  }, [summary]);

  const loadSummary = async () => {
    const response = await api.get("/admin/kafka/consumed-events/summary");
    setSummary(response.data);
  };

  const buildParams = () => {
    const params = {};

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        params[key] = value;
      }
    });

    return params;
  };

  const loadEvents = async () => {
    setLoadingEvents(true);

    try {
      const response = await api.get("/admin/kafka/consumed-events", {
        params: buildParams()
      });

      setEvents(response.data);
    } finally {
      setLoadingEvents(false);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    setError("");

    try {
      await loadSummary();
      await loadEvents();
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement du Kafka Monitoring.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleFilterChange = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const applyFilters = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await loadEvents();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'application des filtres.");
    }
  };

  const resetFilters = async () => {
    const emptyFilters = {
      kafka_topic: "",
      event_type: "",
      event_topic: "",
      user_id: "",
      customer_id: "",
      product_id: "",
      order_id: "",
      payment_id: "",
      limit: 100
    };

    setFilters(emptyFilters);
    setLoadingEvents(true);

    try {
      const response = await api.get("/admin/kafka/consumed-events", {
        params: emptyFilters
      });
      setEvents(response.data);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la réinitialisation des filtres.");
    } finally {
      setLoadingEvents(false);
    }
  };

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

  const getTopicStyle = (topic) => {
    const value = String(topic || "").toLowerCase();

    if (value.includes("cart")) {
      return { background: "#ffedd5", color: "#c2410c", border: "1px solid #fed7aa" };
    }

    if (value.includes("user")) {
      return { background: "#e0f2fe", color: "#0369a1", border: "1px solid #bae6fd" };
    }

    if (value.includes("product")) {
      return { background: "#dbeafe", color: "#1d4ed8", border: "1px solid #bfdbfe" };
    }

    if (value.includes("payment")) {
      return { background: "#dcfce7", color: "#166534", border: "1px solid #bbf7d0" };
    }

    if (value.includes("fraud")) {
      return { background: "#fee2e2", color: "#991b1b", border: "1px solid #fecaca" };
    }

    if (value.includes("agent")) {
      return { background: "#f3e8ff", color: "#7e22ce", border: "1px solid #e9d5ff" };
    }

    return { background: "#f1f5f9", color: "#334155", border: "1px solid #e2e8f0" };
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.loadingCard}>
          <RefreshCw size={30} />
          <h3>Chargement Kafka Monitoring...</h3>
          <p>Lecture des événements consommés depuis Kafka.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.badge}>
            <RadioTower size={16} />
            Kafka Real-Time Monitoring
          </div>

          <h1 style={styles.title}>Kafka Monitoring</h1>

          <p style={styles.subtitle}>
            Supervision des événements réellement consommés depuis Kafka puis stockés dans PostgreSQL.
          </p>
        </div>

        <button style={styles.refreshButton} onClick={loadAll}>
          <RefreshCw size={18} />
          Actualiser
        </button>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div style={styles.kpiGrid}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Activity size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Consumed Events</p>
            <h2 style={styles.kpiValue}>{summary?.total_consumed_events || 0}</h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <Server size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Kafka Topics</p>
            <h2 style={styles.kpiValue}>{summary?.events_by_kafka_topic?.length || 0}</h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <BarChart3 size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Event Types</p>
            <h2 style={styles.kpiValue}>{summary?.events_by_type?.length || 0}</h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Pipeline Status</p>
            <h2 style={styles.kpiValue}>Active</h2>
          </div>
        </div>
      </div>

      <div style={styles.pipelinePanel}>
        <div>
          <div style={styles.pipelineBadge}>
            <Zap size={16} />
            Real Event Streaming Pipeline
          </div>

          <h2 style={styles.pipelineTitle}>
            React → FastAPI → PostgreSQL → Kafka → Consumer → PostgreSQL
          </h2>

          <p style={styles.pipelineText}>
            Cette page prouve que les événements générés par la plateforme passent réellement par Kafka,
            sont consommés par un consumer Python, puis sauvegardés dans la table kafka_consumed_events.
          </p>
        </div>

        <div style={styles.pipelineSteps}>
          <span>React</span>
          <span>FastAPI</span>
          <span>Kafka</span>
          <span>Consumer</span>
          <span>PostgreSQL</span>
        </div>
      </div>

      <div style={styles.mainGrid}>
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Consumed Events by Topic</h2>
              <p style={styles.panelSubtitle}>Répartition des messages réellement consommés.</p>
            </div>
            <RadioTower size={20} />
          </div>

          <div style={styles.list}>
            {summary?.events_by_kafka_topic?.map((item) => (
              <div key={item.kafka_topic} style={styles.topicRow}>
                <div>
                  <span style={{ ...styles.topicBadge, ...getTopicStyle(item.kafka_topic) }}>
                    {item.kafka_topic}
                  </span>
                </div>

                <div style={styles.topicStats}>
                  <div style={styles.progressTrack}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${Math.min(item.percentage || 0, 100)}%`
                      }}
                    />
                  </div>

                  <strong>{item.count}</strong>
                  <small>{item.percentage}%</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Latest Kafka Offsets</h2>
              <p style={styles.panelSubtitle}>Dernier offset consommé par topic.</p>
            </div>
            <Clock size={20} />
          </div>

          <div style={styles.list}>
            {summary?.latest_offsets?.map((item) => (
              <div key={item.kafka_topic} style={styles.offsetRow}>
                <span style={{ ...styles.topicBadge, ...getTopicStyle(item.kafka_topic) }}>
                  {item.kafka_topic}
                </span>
                <strong>Offset {item.latest_offset}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.mainGrid}>
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Events by Type</h2>
              <p style={styles.panelSubtitle}>Types d’événements consommés depuis Kafka.</p>
            </div>
            <BarChart3 size={20} />
          </div>

          <div style={styles.list}>
            {summary?.events_by_type?.map((item) => (
              <div key={item.event_type} style={styles.offsetRow}>
                <strong>{item.event_type}</strong>
                <span>{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Top Customers</h2>
              <p style={styles.panelSubtitle}>Clients les plus actifs selon Kafka.</p>
            </div>
            <User size={20} />
          </div>

          <div style={styles.list}>
            {summary?.top_customers?.length > 0 ? (
              summary.top_customers.map((item) => (
                <div key={item.customer_id} style={styles.offsetRow}>
                  <strong>Customer {item.customer_id}</strong>
                  <span>{item.events_count} événements</span>
                </div>
              ))
            ) : (
              <p style={styles.emptyText}>Aucun client détecté.</p>
            )}
          </div>
        </div>
      </div>

      <div style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>Filtres Kafka</h2>
            <p style={styles.panelSubtitle}>Filtrer les événements consommés depuis Kafka.</p>
          </div>
          <Filter size={20} />
        </div>

        <form onSubmit={applyFilters} style={styles.filters}>
          <div style={styles.threeCols}>
            <div style={styles.field}>
              <label style={styles.label}>Kafka Topic</label>
              <select
                style={styles.input}
                value={filters.kafka_topic}
                onChange={(e) => handleFilterChange("kafka_topic", e.target.value)}
              >
                <option value="">Tous les topics</option>
                {kafkaTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Event Type</label>
              <select
                style={styles.input}
                value={filters.event_type}
                onChange={(e) => handleFilterChange("event_type", e.target.value)}
              >
                <option value="">Tous les types</option>
                {eventTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Event Topic</label>
              <input
                style={styles.input}
                value={filters.event_topic}
                onChange={(e) => handleFilterChange("event_topic", e.target.value)}
                placeholder="ex: cart_events"
              />
            </div>
          </div>

          <div style={styles.fourCols}>
            <div style={styles.field}>
              <label style={styles.label}>User ID</label>
              <input
                style={styles.input}
                value={filters.user_id}
                onChange={(e) => handleFilterChange("user_id", e.target.value)}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Customer ID</label>
              <input
                style={styles.input}
                value={filters.customer_id}
                onChange={(e) => handleFilterChange("customer_id", e.target.value)}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Product ID</label>
              <input
                style={styles.input}
                value={filters.product_id}
                onChange={(e) => handleFilterChange("product_id", e.target.value)}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Limit</label>
              <input
                type="number"
                min="1"
                max="500"
                style={styles.input}
                value={filters.limit}
                onChange={(e) => handleFilterChange("limit", e.target.value)}
              />
            </div>
          </div>

          <div style={styles.filterActions}>
            <button type="submit" style={styles.applyButton}>
              <Search size={17} />
              Appliquer
            </button>

            <button type="button" style={styles.resetButton} onClick={resetFilters}>
              <X size={17} />
              Réinitialiser
            </button>
          </div>
        </form>
      </div>

      <div style={styles.tablePanel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>Consumed Kafka Events</h2>
            <p style={styles.panelSubtitle}>
              Table des événements consommés par Kafka Consumer et stockés dans PostgreSQL.
            </p>
          </div>

          {loadingEvents && <RefreshCw size={20} />}
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>DB ID</th>
                <th style={styles.th}>Kafka Topic</th>
                <th style={styles.th}>Offset</th>
                <th style={styles.th}>Key</th>
                <th style={styles.th}>Event Type</th>
                <th style={styles.th}>User</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Product</th>
                <th style={styles.th}>Consumed At</th>
                <th style={styles.th}>Payload</th>
              </tr>
            </thead>

            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan="10" style={styles.emptyCell}>
                    Aucun événement Kafka consommé trouvé.
                  </td>
                </tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} style={styles.tr}>
                    <td style={styles.td}>#{event.id}</td>

                    <td style={styles.td}>
                      <span style={{ ...styles.topicBadge, ...getTopicStyle(event.kafka_topic) }}>
                        {event.kafka_topic}
                      </span>
                    </td>

                    <td style={styles.td}>
                      P{event.kafka_partition} / O{event.kafka_offset}
                    </td>

                    <td style={styles.td}>{event.kafka_key || "-"}</td>
                    <td style={styles.td}>{event.event_type || "-"}</td>
                    <td style={styles.td}>{event.user_id || "-"}</td>
                    <td style={styles.td}>{event.customer_id || "-"}</td>
                    <td style={styles.td}>{event.product_id || "-"}</td>
                    <td style={styles.td}>{formatDate(event.consumed_at)}</td>

                    <td style={styles.td}>
                      <details>
                        <summary style={styles.summary}>Voir JSON</summary>
                        <pre style={styles.pre}>
                          {formatJson(event.raw_payload || event.event_data)}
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
    marginTop: "8px"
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
    maxWidth: "760px"
  },
  pipelineSteps: {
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
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)",
    marginBottom: "22px"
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
  topicRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    padding: "12px",
    borderRadius: "14px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0"
  },
  topicStats: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: "230px"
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
  topicBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 900,
    whiteSpace: "nowrap"
  },
  filters: {
    display: "flex",
    flexDirection: "column",
    gap: "14px"
  },
  threeCols: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "14px"
  },
  fourCols: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr 1fr",
    gap: "14px"
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px"
  },
  label: {
    fontSize: "13px",
    fontWeight: 800,
    color: "#334155"
  },
  input: {
    width: "100%",
    border: "1px solid #cbd5e1",
    borderRadius: "12px",
    padding: "11px 12px",
    fontSize: "14px",
    outline: "none"
  },
  filterActions: {
    display: "flex",
    gap: "12px"
  },
  applyButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "none",
    background: "#0f172a",
    color: "white",
    borderRadius: "12px",
    padding: "12px 16px",
    fontWeight: 800,
    cursor: "pointer"
  },
  resetButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #cbd5e1",
    background: "white",
    color: "#334155",
    borderRadius: "12px",
    padding: "12px 16px",
    fontWeight: 800,
    cursor: "pointer"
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