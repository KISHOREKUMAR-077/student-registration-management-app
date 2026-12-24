import './StatCard.css';

/**
 * Reusable dashboard KPI / statistic card with Vibrant Modern Campus accent tones.
 */
export function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  return (
    <article className={`stat-card stat-card--${tone}`.trim()}>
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
          <Icon size={22} strokeWidth={2} />
        </div>
      )}
    </article>
  );
}
