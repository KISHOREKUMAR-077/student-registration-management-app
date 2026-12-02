import './StatCard.css';

/**
 * Reusable dashboard KPI / statistic card.
 */
export function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  return (
    <article className="stat-card">
      <div>
        <p className="stat-card__label">{label}</p>
        <p className="stat-card__value">{value}</p>
        {hint && <p className="stat-card__hint">{hint}</p>}
      </div>
      {Icon && (
        <div
          className={`stat-card__icon ${tone !== 'primary' ? `stat-card__icon--${tone}` : ''}`.trim()}
          aria-hidden="true"
        >
          <Icon size={20} strokeWidth={2} />
        </div>
      )}
    </article>
  );
}
