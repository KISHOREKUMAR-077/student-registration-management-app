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
  onOpenLogin,
  onLogout,
  children,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="layout">
      <Sidebar
        activeView={activeView}
        onSelectView={onSelectView}
        userRole={currentUser?.role || null}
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
          onOpenLogin={onOpenLogin}
          onLogout={onLogout}
        />
        <main className="layout__content">{children}</main>
      </div>
    </div>
  );
}
