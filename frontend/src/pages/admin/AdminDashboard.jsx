import { useEffect, useState } from "react";
import api from "../../api/api";
import Loader from "../../components/Loader";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const mockRevenueData = [
  { name: 'Jan', revenue: 4000, orders: 240 },
  { name: 'Fév', revenue: 3000, orders: 139 },
  { name: 'Mar', revenue: 2000, orders: 980 },
  { name: 'Avr', revenue: 2780, orders: 390 },
  { name: 'Mai', revenue: 1890, orders: 480 },
  { name: 'Juin', revenue: 2390, orders: 380 },
  { name: 'Juil', revenue: 3490, orders: 430 },
];

const PremiumKPI = ({ title, value, icon, iconColorClass, trend, isPositive }) => (
  <div className="premium-kpi-card">
    <div className="kpi-header">
      <span className="kpi-title">{title}</span>
      <div className={`kpi-icon-wrapper ${iconColorClass}`}>
        {icon}
      </div>
    </div>
    <div className="kpi-value-container">
      <div className="kpi-main-value">{value}</div>
      {trend && (
        <div className={`kpi-trend ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '↗' : '↘'} {trend}
        </div>
      )}
    </div>
  </div>
);

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard")
      .then((response) => setDashboard(response.data))
      .catch((error) => console.error(error));
  }, []);

  if (!dashboard) {
    return <Loader message="Chargement du dashboard..." />;
  }

  const kpis = dashboard.kpis;

  return (
    <div style={{ animation: 'slideInDown 0.3s ease-out' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>Dashboard Overview</h1>
        <p style={{ color: '#64748b', fontSize: '14px' }}>Welcome back, here is what's happening with your store today.</p>
      </div>

      <div className="premium-kpi-grid">
        <PremiumKPI title="Total Revenue" value={`${Number(kpis.total_revenue).toLocaleString()} €`} icon="💰" iconColorClass="icon-green" trend="14.5%" isPositive={true} />
        <PremiumKPI title="Active Customers" value={kpis.total_clients} icon="👥" iconColorClass="icon-blue" trend="5.2%" isPositive={true} />
        <PremiumKPI title="Total Orders" value={kpis.total_orders} icon="📦" iconColorClass="icon-purple" trend="2.1%" isPositive={false} />
        <PremiumKPI title="Fraud Alerts" value={kpis.fraud_alerts} icon="🚨" iconColorClass="icon-orange" trend="12%" isPositive={false} />
      </div>

      <div className="modern-dashboard-grid">
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Revenue Analytics</h3>
            <select style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
              <option>Last 7 months</option>
              <option>This Year</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={mockRevenueData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(val) => `${val}€`} dx={-10} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Recent Activity</h3>
          </div>
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>✓</div>
              <div className="activity-details">
                <div className="activity-title">Order #4829 paid</div>
                <div className="activity-time">2 mins ago</div>
              </div>
              <div className="activity-value">+ 124.50 €</div>
            </div>
            <div className="activity-item">
              <div className="activity-icon" style={{ background: '#eff6ff', color: '#3b82f6' }}>👤</div>
              <div className="activity-details">
                <div className="activity-title">New customer registered</div>
                <div className="activity-time">1 hour ago</div>
              </div>
              <div className="activity-value"></div>
            </div>
            <div className="activity-item">
              <div className="activity-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>🚨</div>
              <div className="activity-details">
                <div className="activity-title">High risk transaction blocked</div>
                <div className="activity-title" style={{ fontSize: '11px', color: '#94a3b8' }}>Order #4828</div>
                <div className="activity-time">3 hours ago</div>
              </div>
              <div className="activity-value"></div>
            </div>
            <div className="activity-item">
              <div className="activity-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>✓</div>
              <div className="activity-details">
                <div className="activity-title">Order #4827 paid</div>
                <div className="activity-time">5 hours ago</div>
              </div>
              <div className="activity-value">+ 45.00 €</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}