import { Menu, Search, X } from 'lucide-react';
import './Header.css';

/**
 * Top application bar featuring title, search bar, and admin profile section.
 */
export function Header({
  title,
  subtitle,
  searchQuery = '',
  onSearchChange,
  onMenuClick,
  isSidebarOpen = false,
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

        <div className="header__profile">
          <div className="header__avatar" aria-hidden="true">
            AD
          </div>
          <div className="header__profile-info">
            <span className="header__profile-name">Admin User</span>
            <span className="header__profile-role">Academic Office</span>
          </div>
        </div>
      </div>
    </header>
  );
}
