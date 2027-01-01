import React, { useState } from "react";
import ClientSidebar from "../components/client/ClientSidebar";
import ClientTopbar from "../components/client/ClientTopbar";

export default function ClientLayout({ children }) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen((prev) => !prev);
  };

  return (
    <div className="client-shell">
      {/* Sidebar fixed left */}
      <ClientSidebar 
        isMobileOpen={isMobileSidebarOpen} 
        setIsMobileOpen={setIsMobileSidebarOpen} 
      />

      {/* Main dashboard content area on the right */}
      <div className="client-main">
        {/* Topbar header */}
        <ClientTopbar 
          onToggleMobileSidebar={toggleMobileSidebar} 
        />

        {/* Dynamic page contents wrapper */}
        <main className="client-content animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}