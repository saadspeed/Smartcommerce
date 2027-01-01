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
  ShieldCheck,
  Sparkles,
  User,
  X,
  Zap
} from "lucide-react";

export default function EventLogs() {
  const [summary, setSummary] = useState(null);
  const [topicsPreview, setTopicsPreview] = useState(null);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    event_type: "",
    event_topic: "",
    user_id: "",
    customer_id: "",
    product_id: "",
    order_id: "",
    payment_id: "",
    limit: 100
  });

  const eventTypes = useMemo(() => {
    if (!summary?.events_by_type) return [];
    return summary.events_by_type.map((item) => item.event_type);
  }, [summary]);

  const eventTopics = useMemo(() => {
    if (!topicsPreview?.topics) return [];
    return topicsPreview.topics.map((item) => item.topic);
  }, [topicsPreview]);

  const loadSummary = async () => {
    const response = await api.get("/admin/events/summary");
    setSummary(response.data);
  };

  const loadTopicsPreview = async () => {
    const response = await api.get("/admin/event-topics");
    setTopicsPreview(response.data);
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
      const response = await api.get("/admin/events", {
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
      await loadTopicsPreview();
      await loadEvents();
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des événements.");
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
      const response = await api.get("/admin/events", {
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

  const getEventBadgeStyle = (eventType) => {
    const type = String(eventType || "").toLowerCase();

    if (type.includes("fraud")) {
      return {
        background: "#fee2e2",
        color: "#b91c1c",
        border: "1px solid #fecaca"
      };
    }

    if (type.includes("payment")) {
      return {
        background: "#dcfce7",
        color: "#166534",
        border: "1px solid #bbf7d0"
      };
    }

    if (type.includes("order")) {
      return {
        background: "#dbeafe",
        color: "#1d4ed8",
        border: "1px solid #bfdbfe"
      };
    }

    if (
      type.includes("recommendation") ||
      type.includes("semantic") ||
      type.includes("smartbi") ||
      type.includes("churn")
    ) {
      return {
        background: "#f3e8ff",
        color: "#7e22ce",
        border: "1px solid #e9d5ff"
      };
    }

    if (type.includes("cart")) {
      return {
        background: "#ffedd5",
        color: "#c2410c",
        border: "1px solid #fed7aa"
      };
    }

    if (type.includes("user")) {
      return {
        background: "#e0f2fe",
        color: "#0369a1",
        border: "1px solid #bae6fd"
      };
    }

    return {
      background: "#f1f5f9",
      color: "#334155",
      border: "1px solid #e2e8f0"
    };
  };

  const getTopicBadgeStyle = (topic) => {
    const value = String(topic || "").toLowerCase();

    if (value.includes("fraud")) {
      return {
        background: "#fee2e2",
        color: "#991b1b",
        border: "1px solid #fecaca"
      };
    }

    if (value.includes("payment")) {
      return {
        background: "#dcfce7",
        color: "#166534",
        border: "1px solid #bbf7d0"
      };
    }

    if (value.includes("cart")) {
      return {
        background: "#ffedd5",
        color: "#c2410c",
        border: "1px solid #fed7aa"
      };
    }

    if (value.includes("agent")) {
      return {
        background: "#f3e8ff",
        color: "#7e22ce",
        border: "1px solid #e9d5ff"
      };
    }

    if (value.includes("product")) {
      return {
        background: "#dbeafe",
        color: "#1d4ed8",
        border: "1px solid #bfdbfe"
      };
    }

    if (value.includes("user")) {
      return {
        background: "#e0f2fe",
        color: "#0369a1",
        border: "1px solid #bae6fd"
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
          <RefreshCw size={28} />
          <h3>Chargement des Event Logs...</h3>
          <p>Récupération des événements, topics Kafka et statistiques.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.badge}>
            <Database size={16} />
            PostgreSQL Event Tracking
          </div>

          <h1 style={styles.title}>Event Logs</h1>

          <p style={styles.subtitle}>
            Suivi centralisé des actions générées par la plateforme avant l’intégration de Kafka.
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
            <p style={styles.kpiLabel}>Total Events</p>
            <h2 style={styles.kpiValue}>{summary?.total_events || 0}</h2>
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
            <RadioTower size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Kafka Topics</p>
            <h2 style={styles.kpiValue}>{topicsPreview?.topics_count || 0}</h2>
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiIcon}>
            <ShieldCheck size={22} />
          </div>
          <div>
            <p style={styles.kpiLabel}>Ready for Kafka</p>
            <h2 style={styles.kpiValue}>{topicsPreview?.kafka_ready ? "Yes" : "No"}</h2>
          </div>
        </div>
      </div>

      <div style={styles.kafkaPanel}>
        <div style={styles.panelHeader}>
          <div>
            <div style={styles.kafkaBadge}>
              <Zap size={16} />
              Kafka Topics Preview
            </div>
            <h2 style={styles.panelTitle}>Prévisualisation des futurs topics Kafka</h2>
            <p style={styles.panelSubtitle}>
              Chaque événement est déjà classé dans un topic logique. Le backend pourra ensuite envoyer ces payloads vers Kafka.
            </p>
          </div>

          <div style={styles.kafkaStatus}>
            <CheckCircle2 size={18} />
            {topicsPreview?.null_topic_count === 0
              ? "Tous les événements sont classés"
              : `${topicsPreview?.null_topic_count} événements non classés`}
          </div>
        </div>

        <div style={styles.topicGrid}>
          {topicsPreview?.topics?.map((topic) => {
            const latestEvent = topicsPreview?.latest_events_by_topic?.[topic.topic];

            return (
              <div key={topic.topic} style={styles.topicCard}>
                <div style={styles.topicHeader}>
                  <span style={{ ...styles.topicBadge, ...getTopicBadgeStyle(topic.topic) }}>
                    {topic.topic}
                  </span>

                  <span
                    style={{
                      ...styles.statusBadge,
                      background: topic.status === "ready" ? "#dcfce7" : "#f1f5f9",
                      color: topic.status === "ready" ? "#166534" : "#64748b",
                      border: topic.status === "ready" ? "1px solid #bbf7d0" : "1px solid #e2e8f0"
                    }}
                  >
                    {topic.status}
                  </span>
                </div>

                <div style={styles.topicStats}>
                  <strong>{topic.events_count}</strong>
                  <span>événements</span>
                  <small>{topic.percentage}% du total</small>
                </div>

                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${Math.min(topic.percentage || 0, 100)}%`
                    }}
                  />
                </div>

                <p style={styles.topicDescription}>
                  {topic.description}
                </p>

                <div style={styles.latestTopicEvent}>
                  <span>Dernier événement :</span>
                  <strong>{latestEvent?.event_type || "Aucun"}</strong>
                  {latestEvent?.created_at && (
                    <small>{formatDate(latestEvent.created_at)}</small>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={styles.mainGrid}>
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Events by Type</h2>
              <p style={styles.panelSubtitle}>Répartition des événements enregistrés.</p>
            </div>
            <Sparkles size={20} />
          </div>

          <div style={styles.eventTypeList}>
            {summary?.events_by_type?.map((item) => (
              <div key={item.event_type} style={styles.eventTypeItem}>
                <span style={styles.eventTypeName}>{item.event_type}</span>
                <div style={styles.eventTypeRight}>
                  <div style={styles.progressTrack}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${Math.min(
                          100,
                          ((item.count || 0) / Math.max(summary?.total_events || 1, 1)) * 100
                        )}%`
                      }}
                    />
                  </div>
                  <strong style={styles.eventCount}>{item.count}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Filtres</h2>
              <p style={styles.panelSubtitle}>
                Recherche par type, topic, client, produit, commande ou paiement.
              </p>
            </div>
            <Filter size={20} />
          </div>

          <form onSubmit={applyFilters} style={styles.filters}>
            <div style={styles.twoCols}>
              <div style={styles.field}>
                <label style={styles.label}>Event Type</label>
                <select
                  style={styles.input}
                  value={filters.event_type}
                  onChange={(e) => handleFilterChange("event_type", e.target.value)}
                >
                  <option value="">Tous les événements</option>
                  {eventTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Event Topic</label>
                <select
                  style={styles.input}
                  value={filters.event_topic}
                  onChange={(e) => handleFilterChange("event_topic", e.target.value)}
                >
                  <option value="">Tous les topics</option>
                  {eventTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={styles.twoCols}>
              <div style={styles.field}>
                <label style={styles.label}>User ID</label>
                <input
                  style={styles.input}
                  value={filters.user_id}
                  onChange={(e) => handleFilterChange("user_id", e.target.value)}
                  placeholder="ex: 8364"
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Customer ID</label>
                <input
                  style={styles.input}
                  value={filters.customer_id}
                  onChange={(e) => handleFilterChange("customer_id", e.target.value)}
                  placeholder="ex: 14880"
                />
              </div>
            </div>

            <div style={styles.threeCols}>
              <div style={styles.field}>
                <label style={styles.label}>Product ID</label>
                <input
                  style={styles.input}
                  value={filters.product_id}
                  onChange={(e) => handleFilterChange("product_id", e.target.value)}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Order ID</label>
                <input
                  style={styles.input}
                  value={filters.order_id}
                  onChange={(e) => handleFilterChange("order_id", e.target.value)}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Payment ID</label>
                <input
                  style={styles.input}
                  value={filters.payment_id}
                  onChange={(e) => handleFilterChange("payment_id", e.target.value)}
                />
              </div>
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
      </div>

      <div style={styles.tablePanel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>Latest Platform Events</h2>
            <p style={styles.panelSubtitle}>
              Liste détaillée des événements enregistrés dans la table platform_events.
            </p>
          </div>

          {loadingEvents && <RefreshCw size={20} />}
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Topic</th>
                <th style={styles.th}>User</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Product</th>
                <th style={styles.th}>Order</th>
                <th style={styles.th}>Payment</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Event Data</th>
              </tr>
            </thead>

            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td style={styles.emptyCell} colSpan="10">
                    Aucun événement trouvé avec ces filtres.
                  </td>
                </tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} style={styles.tr}>
                    <td style={styles.td}>#{event.id}</td>

                    <td style={styles.td}>
                      <span style={{ ...styles.eventBadge, ...getEventBadgeStyle(event.event_type) }}>
                        {event.event_type}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <span style={{ ...styles.topicMiniBadge, ...getTopicBadgeStyle(event.event_topic) }}>
                        {event.event_topic || "-"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <User size={14} /> {event.user_id || "-"}
                    </td>

                    <td style={styles.td}>{event.customer_id || "-"}</td>
                    <td style={styles.td}>{event.product_id || "-"}</td>
                    <td style={styles.td}>{event.order_id || "-"}</td>
                    <td style={styles.td}>{event.payment_id || "-"}</td>
                    <td style={styles.td}>{formatDate(event.created_at)}</td>

                    <td style={styles.td}>
                      <details>
                        <summary style={styles.summary}>Voir JSON</summary>
                        <pre style={styles.pre}>
                          {formatJson(event.event_data)}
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
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "24px",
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
    fontWeight: 700,
    fontSize: "13px",
    marginBottom: "12px"
  },
  title: {
    fontSize: "36px",
    margin: 0,
    fontWeight: 900,
    color: "#0f172a"
  },
  subtitle: {
    marginTop: "8px",
    color: "#64748b",
    fontSize: "15px"
  },
  refreshButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "none",
    padding: "12px 18px",
    borderRadius: "14px",
    background: "#2563eb",
    color: "white",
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
    alignItems: "center",
    gap: "14px",
    background: "white",
    borderRadius: "18px",
    border: "1px solid #e2e8f0",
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
  kafkaPanel: {
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    borderRadius: "24px",
    padding: "26px",
    marginBottom: "22px",
    color: "white",
    boxShadow: "0 20px 45px rgba(15, 23, 42, 0.25)"
  },
  kafkaBadge: {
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
  kafkaStatus: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 14px",
    borderRadius: "999px",
    background: "rgba(34, 197, 94, 0.14)",
    color: "#bbf7d0",
    border: "1px solid rgba(187, 247, 208, 0.25)",
    fontWeight: 800,
    fontSize: "13px"
  },
  topicGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "16px",
    marginTop: "18px"
  },
  topicCard: {
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "18px",
    padding: "18px",
    backdropFilter: "blur(10px)"
  },
  topicHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "14px"
  },
  topicBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "7px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 900,
    whiteSpace: "nowrap"
  },
  statusBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 9px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 900,
    whiteSpace: "nowrap"
  },
  topicStats: {
    display: "flex",
    alignItems: "baseline",
    gap: "8px",
    marginBottom: "10px"
  },
  topicDescription: {
    color: "#cbd5e1",
    fontSize: "13px",
    lineHeight: "1.5",
    minHeight: "58px"
  },
  latestTopicEvent: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    padding: "12px",
    borderRadius: "12px",
    background: "rgba(15, 23, 42, 0.45)",
    color: "#e2e8f0",
    fontSize: "12px"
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
    alignItems: "flex-start",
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
  eventTypeList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  eventTypeItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "14px",
    padding: "12px",
    borderRadius: "14px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0"
  },
  eventTypeName: {
    fontWeight: 800,
    fontSize: "14px"
  },
  eventTypeRight: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: "170px"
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
    background: "#2563eb",
    borderRadius: "999px"
  },
  eventCount: {
    minWidth: "32px",
    textAlign: "right"
  },
  filters: {
    display: "flex",
    flexDirection: "column",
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
    outline: "none",
    background: "white"
  },
  twoCols: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px"
  },
  threeCols: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "14px"
  },
  filterActions: {
    display: "flex",
    gap: "12px",
    marginTop: "4px"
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
  eventBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 900,
    whiteSpace: "nowrap"
  },
  topicMiniBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 900,
    whiteSpace: "nowrap"
  },
  summary: {
    cursor: "pointer",
    fontWeight: 800,
    color: "#2563eb"
  },
  pre: {
    maxWidth: "420px",
    maxHeight: "220px",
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