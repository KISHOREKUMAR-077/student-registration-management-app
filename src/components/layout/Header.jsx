import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import { Button } from '../common';
import './Header.css';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'GU'
  );
}

/**
 * Top application bar featuring title, search bar, notifications menu, and profile dropdown.
 */
export function Header({
  title,
  subtitle,
  searchQuery = '',
  onSearchChange,
  showSearch = true,
  onMenuClick,
  isSidebarOpen = false,
  currentUser = null,
  notifications = [],
  onSelectView,
  onOpenLogin,
  onLogout,
}) {
  const [openMenu, setOpenMenu] = useState(null); // 'notifications' | 'profile' | null
  const actionsRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return undefined;

    const handleOutsideClick = (event) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const alertCount = notifications.filter((item) => item.tone === 'warning').length;
  const isStudent = currentUser?.role === 'student';

  const handleNotificationClick = (item) => {
    setOpenMenu(null);
    if (item.action === 'login') {
      onOpenLogin?.();
      return;
    }
    if (item.targetView) {
      onSelectView?.(item.targetView);
    }
  };

  return (
    <header className="header">
      <div className="header__left">
        <button
          type="button"
          className="header__menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={isSidebarOpen}
        >
          <Menu size={18} />
        </button>
        <div className="header__heading">
          <h1 className="header__title">{title}</h1>
          {subtitle && <p className="header__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="header__right" ref={actionsRef}>
        {showSearch && (
          <div className="header__search">
            <Search size={16} className="header__search-icon" aria-hidden="true" />
            <input
              type="text"
              inputMode="search"
              className="header__search-input"
              placeholder="Search by name, email, or student ID..."
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              aria-label="Search students"
            />
            {searchQuery && (
              <button
                type="button"
                className="header__search-clear"
                onClick={() => onSearchChange?.('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        <div className="header__menu-wrap">
          <button
            type="button"
            className={`header__icon-btn ${
              openMenu === 'notifications' ? 'header__icon-btn--active' : ''
            }`.trim()}
            onClick={() =>
              setOpenMenu((prev) => (prev === 'notifications' ? null : 'notifications'))
            }
            aria-label="Notifications"
            aria-expanded={openMenu === 'notifications'}
            aria-haspopup="menu"
          >
            <Bell size={18} />
            {alertCount > 0 && (
              <span className="header__notif-badge" aria-label={`${alertCount} alerts`}>
                {alertCount}
              </span>
            )}
          </button>

          {openMenu === 'notifications' && (
            <div className="header__popover header__popover--notifications" role="menu">
              <div className="header__popover-head">
                <span>Notifications</span>
                {alertCount > 0 && (
                  <span className="header__popover-count">{alertCount} attention</span>
                )}
              </div>
              <div className="header__notif-list">
                {notifications.length === 0 ? (
                  <div className="header__notif-empty">
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>You are all caught up.</span>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="header__notif-item"
                      onClick={() => handleNotificationClick(item)}
                      role="menuitem"
                    >
                      <span
                        className={`header__notif-dot header__notif-dot--${
                          item.tone || 'info'
                        }`.trim()}
                        aria-hidden="true"
                      />
                      <div className="header__notif-body">
                        <p className="header__notif-title">{item.title}</p>
                        {item.description && (
                          <p className="header__notif-desc">{item.description}</p>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="header__profile">
          {currentUser ? (
            <div className="header__menu-wrap">
              <button
                type="button"
                className="header__profile-trigger"
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
                }
                aria-expanded={openMenu === 'profile'}
                aria-haspopup="menu"
              >
                <div className="header__avatar" aria-hidden="true">
                  {getInitials(currentUser.name)}
                </div>
                <div className="header__profile-info">
                  <span className="header__profile-name">{currentUser.name}</span>
                  <span className="header__profile-role">
                    {isStudent ? 'Student Account' : 'Administrator'}
                  </span>
                </div>
                <ChevronDown size={15} className="header__chevron" aria-hidden="true" />
              </button>

              {openMenu === 'profile' && (
                <div className="header__popover header__popover--profile" role="menu">
                  <div className="header__popover-user">
                    <p className="header__popover-name">{currentUser.name}</p>
                    <p className="header__popover-email">{currentUser.email}</p>
                    <span className="header__role-pill">
                      {isStudent ? 'Student Role' : 'Administrator Role'}
                    </span>
                  </div>

                  <div className="header__popover-links">
                    <button
                      type="button"
                      className="header__popover-item"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenu(null);
                        onSelectView?.(isStudent ? 'student-dashboard' : 'dashboard');
                      }}
                    >
                      {isStudent ? <User size={15} /> : <LayoutDashboard size={15} />}
                      <span>{isStudent ? 'Student Dashboard' : 'Admin Dashboard'}</span>
                    </button>
                    <button
                      type="button"
                      className="header__popover-item"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenu(null);
                        onSelectView?.(isStudent ? 'my-documents' : 'documents');
                      }}
                    >
                      <FileText size={15} />
                      <span>{isStudent ? 'My Documents' : 'Document Management'}</span>
                    </button>
                  </div>

                  <div className="header__popover-footer">
                    <button
                      type="button"
                      className="header__popover-item header__popover-item--danger"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenu(null);
                        onLogout?.();
                      }}
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Button variant="primary" size="sm" onClick={onOpenLogin}>
              <LogIn size={14} />
              <span>Sign In</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
