import { LogIn, LogOut, Menu, Search, X } from 'lucide-react';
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
 * Top application bar featuring title, search bar, and authenticated session controls.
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
  onOpenLogin,
  onLogout,
}) {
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
        <div>
          <h1 className="header__title">{title}</h1>
          {subtitle && <p className="header__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="header__right">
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

        <div className="header__profile">
          {currentUser ? (
            <>
              <div className="header__avatar" aria-hidden="true">
                {getInitials(currentUser.name)}
              </div>
              <div className="header__profile-info">
                <span className="header__profile-name">{currentUser.name}</span>
                <span className="header__profile-role">
                  {currentUser.role === 'admin' ? 'Administrator' : 'Student Account'}
                </span>
              </div>
              <Button variant="secondary" size="sm" onClick={onLogout}>
                <LogOut size={14} />
                <span>Sign Out</span>
              </Button>
            </>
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
