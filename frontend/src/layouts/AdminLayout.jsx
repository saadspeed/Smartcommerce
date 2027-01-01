import AdminSidebar from "../components/AdminSidebar";

export default function AdminLayout({ children }) {
  return (
    <div className="admin-layout-wrapper">
      <AdminSidebar />
      <div className="admin-main-content">
        <header className="admin-top-header" style={{ justifyContent: "flex-end" }}>
          <div className="header-actions">
            <button className="icon-btn">🔔</button>
            <button className="icon-btn">⚙️</button>
          </div>
        </header>
        <main className="admin-page-container">
          {children}
        </main>
      </div>
    </div>
  );
}