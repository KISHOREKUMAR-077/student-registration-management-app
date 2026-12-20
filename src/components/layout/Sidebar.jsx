import { GraduationCap, X } from 'lucide-react';
import { NAV_ITEMS } from '../../constants/navigation';
import './Sidebar.css';

/**
 * Responsive application sidebar with primary module navigation.
 */
export function Sidebar({ activeView, onSelectView, isOpen, onClose }) {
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
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`.trim()}>
        <div className="sidebar__brand">
          <div className="sidebar__brand-link">
            <div className="sidebar__logo" aria-hidden="true">
              <GraduationCap size={18} />
            </div>
            <div>
              <p className="sidebar__brand-title">EduManage</p>
              <p className="sidebar__brand-sub">Student Portal</p>
            </div>
          </div>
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
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`sidebar__nav-item ${
                  isActive ? 'sidebar__nav-item--active' : ''
                }`.trim()}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <p>EduManage Full-Stack</p>
          <p>Students & Documents</p>
        </div>
      </aside>
    </>
  );
}
