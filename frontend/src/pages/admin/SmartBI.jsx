import React, { useState } from "react";
import api from "../../api/api";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";
import {
  Sparkles,
  BarChart3,
  Code2,
  FileJson,
  AlertTriangle,
  CheckCircle2,
  Database,
  Activity,
  Table2
} from "lucide-react";

export default function SmartBI() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const suggestions = [
    "Ventes par pays",
    "Analyse les transactions frauduleuses récentes",
    "Donne-moi les kpi churn",
    "Analyse le churn du client 12350",
    "Donne-moi le résumé du pipeline Kafka"
  ];

  const handleAnalyze = async (e) => {
    e.preventDefault();

    if (!query.trim()) {
      setError("Veuillez saisir une question SmartBI.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setActiveTab("dashboard");

    try {
      const response = await api.post("/agents/smartbi", {
        query: query.trim()
      });

      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'analyse SmartBI.");
    } finally {
      setLoading(false);
    }
  };

  const getDashboardConfig = () => {
    if (!result) return null;

    if (result?.data?.dashboard_config) {
      return result.data.dashboard_config;
    }

    if (result?.data?.result?.dashboard_config) {
      return result.data.result.dashboard_config;
    }

    if (result?.data?.data?.dashboard_config) {
      return result.data.data.dashboard_config;
    }

    return null;
  };

  const getSql = () => {
    if (!result) return "";

    return (
      result?.data?.sql ||
      result?.data?.result?.sql ||
      result?.data?.dashboard_config?.sql ||
      ""
    );
  };

  const getDax = () => {
    if (!result) return "";

    return (
      result?.data?.dax ||
      result?.data?.result?.dax ||
      result?.data?.dashboard_config?.dax ||
      ""
    );
  };

  const dashboardConfig = getDashboardConfig();

  const formatValue = (value) => {
    if (value === null || value === undefined) return "-";

    if (typeof value === "number") {
      if (Number.isInteger(value)) {
        return value.toLocaleString("fr-FR");
      }

      return value.toLocaleString("fr-FR", {
        maximumFractionDigits: 2
      });
    }

    return String(value);
  };

  const formatDate = (value) => {
    if (!value) return "-";

    try {
      return new Date(value).toLocaleString("fr-FR", {
        dateStyle: "short",
        timeStyle: "medium"
      });
    } catch {
      return String(value);
    }
  };

  const shortenLabel = (value) => {
    if (!value) return "-";

    const text = String(value);

    if (text.length <= 18) return text;

    return `${text.slice(0, 18)}...`;
  };

  const normalizeTableValue = (value) => {
    if (value === null || value === undefined) return "-";

    if (
      typeof value === "string" &&
      value.includes("T") &&
      value.includes(":") &&
      value.length > 15
    ) {
      return formatDate(value);
    }

    if (typeof value === "number") {
      return formatValue(value);
    }

    return String(value);
  };

  const renderKpiIcon = (index) => {
    const icons = [
      <Activity size={22} />,
      <Database size={22} />,
      <BarChart3 size={22} />,
      <CheckCircle2 size={22} />,
      <Sparkles size={22} />
    ];

    return icons[index % icons.length];
  };

  const renderKpis = () => {
    const kpis = dashboardConfig?.kpis || [];

    if (!kpis.length) return null;

    return (
      <div style={styles.kpiGrid}>
        {kpis.map((kpi, index) => (
          <div key={kpi.kpi_id || index} style={styles.kpiCard}>
            <div style={styles.kpiIcon}>
              {renderKpiIcon(index)}
            </div>

            <div>
              <p style={styles.kpiLabel}>
                {kpi.name || kpi.kpi_id || "KPI"}
              </p>
              <h2 style={styles.kpiValue}>
                {formatValue(kpi.value)}
              </h2>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTableChart = (chart) => {
    const rows = chart?.data || [];
    const columns = chart?.columns || [];

    const finalColumns =
      columns.length > 0
        ? columns
        : rows.length > 0
          ? Object.keys(rows[0])
          : [];

    return (
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              {finalColumns.map((column) => (
                <th key={column} style={styles.th}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={finalColumns.length || 1} style={styles.emptyCell}>
                  Aucune donnée disponible.
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={index} style={styles.tr}>
                  {finalColumns.map((column) => (
                    <td key={column} style={styles.td}>
                      {normalizeTableValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  };

  const renderBarChart = (chart) => {
    const data = chart?.data || [];
    const xKey = chart?.x_axis || "value";
    const yKey = chart?.y_axis || "name";

    return (
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 40, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" tick={{ fontSize: 12 }} />
          <YAxis
            type="category"
            dataKey={yKey}
            tickFormatter={shortenLabel}
            tick={{ fontSize: 12 }}
            width={120}
          />
          <Tooltip />
          <Bar dataKey={xKey} fill="#2563eb" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderColumnChart = (chart) => {
    const data = chart?.data || [];
    const xKey = chart?.x_axis || "name";
    const yKey = chart?.y_axis || "value";

    return (
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={data}
          margin={{ top: 10, right: 20, left: 10, bottom: 55 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey={xKey}
            tickFormatter={shortenLabel}
            tick={{ fontSize: 11 }}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey={yKey} fill="#2563eb" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderLineChart = (chart) => {
    const data = chart?.data || [];
    const xKey = chart?.x_axis || "name";
    const yKey = chart?.y_axis || "value";

    return (
      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={data}
          margin={{ top: 10, right: 20, left: 10, bottom: 45 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey={xKey}
            tickFormatter={shortenLabel}
            tick={{ fontSize: 11 }}
            angle={-30}
            textAnchor="end"
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey={yKey}
            stroke="#2563eb"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderAreaChart = (chart) => {
    const data = chart?.data || [];
    const xKey = chart?.x_axis || "name";
    const yKey = chart?.y_axis || "value";

    return (
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart
          data={data}
          margin={{ top: 10, right: 20, left: 10, bottom: 45 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey={xKey}
            tickFormatter={shortenLabel}
            tick={{ fontSize: 11 }}
            angle={-30}
            textAnchor="end"
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey={yKey}
            stroke="#2563eb"
            fill="#bfdbfe"
            strokeWidth={3}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  };

  const renderChartBody = (chart) => {
    const chartType = String(chart?.type || "").toLowerCase();

    if (chartType === "table") {
      return renderTableChart(chart);
    }

    if (chartType === "bar" || chartType === "horizontal_bar") {
      return renderBarChart(chart);
    }

    if (chartType === "column" || chartType === "bar_column") {
      return renderColumnChart(chart);
    }

    if (chartType === "line") {
      return renderLineChart(chart);
    }

    if (chartType === "area") {
      return renderAreaChart(chart);
    }

    return renderColumnChart(chart);
  };

  const renderDashboard = () => {
    if (!dashboardConfig) {
      return (
        <div style={styles.emptyDashboard}>
          <BarChart3 size={34} />
          <h3>Aucun dashboard SmartBI disponible.</h3>
          <p>Posez une question pour générer un dashboard interactif.</p>
        </div>
      );
    }

    const charts = dashboardConfig?.charts || [];

    return (
      <>
        <div style={styles.insightBox}>
          <Sparkles size={20} />
          <div>
            <h3>{dashboardConfig.title || "SmartBI Dashboard"}</h3>
            <p>
              {dashboardConfig.description ||
                result?.message ||
                "Dashboard généré automatiquement par SmartBI."}
            </p>
          </div>
        </div>

        {renderKpis()}

        <div style={styles.chartsGrid}>
          {charts.map((chart, index) => (
            <div key={chart.chart_id || index} style={styles.chartCard}>
              <div style={styles.chartHeader}>
                <div>
                  <h3>{chart.title || `Visualisation ${index + 1}`}</h3>
                  <p>
                    {chart.type === "table"
                      ? "Table analytique générée depuis PostgreSQL."
                      : `${chart.y_axis || "Dimension"} par ${chart.x_axis || "Valeur"}`}
                  </p>
                </div>

                {chart.type === "table" ? (
                  <Table2 size={20} />
                ) : (
                  <BarChart3 size={20} />
                )}
              </div>

              {renderChartBody(chart)}
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderSqlDax = () => {
    const sql = getSql();
    const dax = getDax();

    return (
      <div style={styles.codeGrid}>
        <div style={styles.codeCard}>
          <div style={styles.codeHeader}>
            <Code2 size={20} />
            <h3>Génération SQL</h3>
          </div>

          <pre style={styles.codeBlock}>
            {sql || "-- Aucune requête SQL générée."}
          </pre>
        </div>

        <div style={styles.codeCard}>
          <div style={styles.codeHeader}>
            <BarChart3 size={20} />
            <h3>Génération DAX (PowerBI)</h3>
          </div>

          <pre style={styles.codeBlock}>
            {dax || "// Aucune mesure DAX générée."}
          </pre>
        </div>
      </div>
    );
  };

  const renderJson = () => {
    return (
      <div style={styles.jsonCard}>
        <div style={styles.codeHeader}>
          <FileJson size={20} />
          <h3>Configuration JSON</h3>
        </div>

        <pre style={styles.jsonBlock}>
          {JSON.stringify(result || {}, null, 2)}
        </pre>
      </div>
    );
  };

  return (
    <div style={styles.page}>
      {error && (
        <div style={styles.errorBox}>
          <AlertTriangle size={20} />
          <span>{error}</span>
          <button style={styles.closeButton} onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      <section style={styles.hero}>
        <div>
          <div style={styles.heroTitleRow}>
            <Sparkles size={42} />
            <h1>SmartBI Agent IA</h1>
          </div>

          <p style={styles.heroText}>
            Posez vos questions en langage naturel. Notre IA génère les requêtes
            analytiques et crée instantanément un tableau de bord interactif sur mesure.
          </p>
        </div>

        <form style={styles.form} onSubmit={handleAnalyze}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex: Donne-moi le résumé du pipeline Kafka"
            style={styles.input}
          />

          <button type="submit" style={styles.generateButton} disabled={loading}>
            <Sparkles size={22} />
            {loading ? "Analyse..." : "Générer"}
          </button>
        </form>

        <div style={styles.suggestionRow}>
          <span>Suggestions :</span>

          {suggestions.map((item) => (
            <button
              key={item}
              type="button"
              style={styles.suggestionButton}
              onClick={() => setQuery(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {result && (
        <>
          <div style={styles.statusBar}>
            <span>
              <strong style={{ color: "#9333ea" }}>● Agent:</strong>{" "}
              {result.agent || "-"}
            </span>

            <span style={styles.separator} />

            <span>
              <strong style={{ color: "#2563eb" }}>● Intention:</strong>{" "}
              {result.intent || "-"}
            </span>

            <span style={styles.separator} />

            <span>
              <strong style={{ color: "#059669" }}>● Statut:</strong>{" "}
              {result.status || "-"}
            </span>
          </div>

          <div style={styles.tabs}>
            <button
              style={activeTab === "dashboard" ? styles.activeTab : styles.tab}
              onClick={() => setActiveTab("dashboard")}
            >
              <BarChart3 size={18} />
              Dashboard
            </button>

            <button
              style={activeTab === "sql" ? styles.activeTab : styles.tab}
              onClick={() => setActiveTab("sql")}
            >
              <Code2 size={18} />
              SQL / DAX
            </button>

            <button
              style={activeTab === "json" ? styles.activeTab : styles.tab}
              onClick={() => setActiveTab("json")}
            >
              <FileJson size={18} />
              Config JSON
            </button>
          </div>

          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "sql" && renderSqlDax()}
          {activeTab === "json" && renderJson()}
        </>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: "34px",
    background: "#f8fafc",
    minHeight: "100vh",
    color: "#0f172a"
  },
  hero: {
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    borderRadius: "28px",
    padding: "42px",
    color: "white",
    boxShadow: "0 18px 45px rgba(15, 23, 42, 0.28)",
    marginBottom: "26px"
  },
  heroTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    marginBottom: "14px"
  },
  heroText: {
    color: "#cbd5e1",
    fontSize: "17px",
    lineHeight: 1.7,
    maxWidth: "780px",
    margin: 0
  },
  form: {
    display: "grid",
    gridTemplateColumns: "1fr 180px",
    gap: "18px",
    marginTop: "34px"
  },
  input: {
    height: "58px",
    borderRadius: "16px",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    background: "rgba(255, 255, 255, 0.08)",
    color: "white",
    padding: "0 22px",
    fontSize: "16px",
    outline: "none"
  },
  generateButton: {
    border: "none",
    borderRadius: "16px",
    background: "#3b82f6",
    color: "white",
    fontWeight: 900,
    fontSize: "16px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    cursor: "pointer",
    boxShadow: "0 14px 30px rgba(59, 130, 246, 0.3)"
  },
  suggestionRow: {
    marginTop: "24px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    color: "#cbd5e1",
    fontSize: "14px"
  },
  suggestionButton: {
    border: "1px solid rgba(255, 255, 255, 0.16)",
    background: "rgba(255, 255, 255, 0.07)",
    color: "white",
    borderRadius: "999px",
    padding: "9px 15px",
    cursor: "pointer",
    fontWeight: 700
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "#fef2f2",
    color: "#b91c1c",
    border: "1px solid #fecaca",
    borderRadius: "16px",
    padding: "16px 18px",
    marginBottom: "24px",
    fontWeight: 700
  },
  closeButton: {
    marginLeft: "auto",
    border: "none",
    background: "transparent",
    fontSize: "24px",
    cursor: "pointer",
    color: "#7f1d1d"
  },
  statusBar: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "14px 18px",
    display: "flex",
    alignItems: "center",
    gap: "18px",
    marginBottom: "22px",
    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.04)"
  },
  separator: {
    width: "1px",
    height: "20px",
    background: "#e2e8f0"
  },
  tabs: {
    display: "inline-flex",
    background: "#eef2f7",
    borderRadius: "16px",
    padding: "6px",
    gap: "6px",
    marginBottom: "24px"
  },
  tab: {
    border: "none",
    background: "transparent",
    color: "#64748b",
    padding: "12px 22px",
    borderRadius: "12px",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontWeight: 800,
    cursor: "pointer"
  },
  activeTab: {
    border: "none",
    background: "white",
    color: "#0f172a",
    padding: "12px 22px",
    borderRadius: "12px",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontWeight: 900,
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(15, 23, 42, 0.08)"
  },
  insightBox: {
    display: "flex",
    gap: "14px",
    alignItems: "flex-start",
    background: "white",
    borderLeft: "4px solid #3b82f6",
    borderRadius: "16px",
    padding: "18px",
    marginBottom: "22px",
    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.04)"
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "24px"
  },
  kpiCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "18px",
    padding: "20px",
    display: "flex",
    gap: "14px",
    alignItems: "center",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  kpiIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "16px",
    background: "#eff6ff",
    color: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  kpiLabel: {
    margin: 0,
    color: "#64748b",
    fontSize: "12px",
    fontWeight: 900,
    textTransform: "uppercase"
  },
  kpiValue: {
    margin: "5px 0 0",
    fontSize: "28px",
    fontWeight: 900
  },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "22px"
  },
  chartCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    padding: "22px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  chartHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "14px",
    alignItems: "flex-start",
    marginBottom: "16px"
  },
  tableWrapper: {
    overflowX: "auto",
    maxHeight: "310px"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px"
  },
  th: {
    textAlign: "left",
    padding: "12px",
    background: "#f8fafc",
    color: "#475569",
    borderBottom: "1px solid #e2e8f0",
    whiteSpace: "nowrap"
  },
  tr: {
    borderBottom: "1px solid #f1f5f9"
  },
  td: {
    padding: "12px",
    color: "#334155",
    whiteSpace: "nowrap"
  },
  emptyCell: {
    textAlign: "center",
    padding: "26px",
    color: "#64748b"
  },
  emptyDashboard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    padding: "40px",
    textAlign: "center",
    color: "#64748b"
  },
  codeGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "22px"
  },
  codeCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  codeHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "18px",
    borderBottom: "1px solid #e2e8f0"
  },
  codeBlock: {
    background: "#0f172a",
    color: "#e2e8f0",
    margin: 0,
    padding: "24px",
    minHeight: "180px",
    overflowX: "auto",
    fontSize: "14px",
    lineHeight: 1.7
  },
  jsonCard: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)"
  },
  jsonBlock: {
    background: "#0f172a",
    color: "#e2e8f0",
    margin: 0,
    padding: "24px",
    minHeight: "420px",
    overflowX: "auto",
    fontSize: "13px",
    lineHeight: 1.7
  }
};