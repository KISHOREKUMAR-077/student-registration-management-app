import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import './DashboardLayout.css';

/**
 * Main dashboard shell pairing the sidebar, top header, and content container.
 */
export function DashboardLayout({
  activeView,
  onSelectView,
  title,
  subtitle,
  searchQuery,
  onSearchChange,
  currentUser,
  notifications = [],
  onOpenLogin,
  onLogout,
  children,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="layout">
      <Sidebar
        activeView={activeView}
        onSelectView={onSelectView}
        currentUser={currentUser}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        onOpenLogin={onOpenLogin}
        onLogout={onLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="layout__main">
        <Header
          title={title}
          subtitle={subtitle}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          showSearch={currentUser?.role !== 'student'}
          onMenuClick={() => setIsSidebarOpen(true)}
          isSidebarOpen={isSidebarOpen}
          currentUser={currentUser}
          notifications={notifications}
          onSelectView={onSelectView}
          onOpenLogin={onOpenLogin}
          onLogout={onLogout}
        />
        <main className="layout__content">{children}</main>
      </div>
    </div>
  );
}
