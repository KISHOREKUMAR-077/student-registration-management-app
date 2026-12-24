import { GraduationCap, LogIn, LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { getNavItemsForRole } from '../../constants/navigation';
import './Sidebar.css';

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
 * Collapsible Vibrant Modern Campus sidebar with role-based navigation and user footer.
 */
export function Sidebar({
  activeView,
  onSelectView,
  currentUser = null,
  isCollapsed = false,
  onToggleCollapse,
  onOpenLogin,
  onLogout,
  isOpen,
  onClose,
}) {
  const userRole = currentUser?.role || null;
  const navItems = getNavItemsForRole(userRole);
  const isStudent = userRole === 'student';

  const handleSelect = (id) => {
    onSelectView(id);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar__backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${isCollapsed ? 'sidebar--collapsed' : ''} ${
          isOpen ? 'sidebar--open' : ''
        }`.trim()}
      >
        <div className="sidebar__brand">
          <div className="sidebar__brand-link">
            <div className="sidebar__logo" aria-hidden="true">
              <GraduationCap size={19} />
            </div>
            {!isCollapsed && (
              <div className="sidebar__brand-text">
                <p className="sidebar__brand-title">EduManage</p>
                <p className="sidebar__brand-sub">
                  {isStudent ? 'Student Portal' : 'Campus Suite'}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            className="sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>

          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Main navigation">
          {!isCollapsed && (
            <p className="sidebar__section-label">
              {isStudent ? 'Student Menu' : 'Management'}
            </p>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={isCollapsed ? item.label : undefined}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`sidebar__nav-item ${
                  isActive ? 'sidebar__nav-item--active' : ''
                }`.trim()}
              >
                <Icon size={18} className="sidebar__nav-icon" />
                {!isCollapsed && <span className="sidebar__nav-label">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          {currentUser ? (
            <div className="sidebar__user-card">
              <div className="sidebar__user-avatar" aria-hidden="true">
                {getInitials(currentUser.name)}
              </div>
              {!isCollapsed && (
                <div className="sidebar__user-meta">
                  <p className="sidebar__user-name">{currentUser.name}</p>
                  <p className="sidebar__user-role">
                    {isStudent ? 'Student' : 'Administrator'}
                  </p>
                </div>
              )}
              <button
                type="button"
                className="sidebar__logout-btn"
                onClick={() => {
                  onClose();
                  onLogout?.();
                }}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="sidebar__signin-btn"
              onClick={() => {
                onClose();
                onOpenLogin?.();
              }}
              title="Sign in"
            >
              <LogIn size={16} />
              {!isCollapsed && <span>Sign In</span>}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
