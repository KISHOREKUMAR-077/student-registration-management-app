import './Card.css';

/**
 * Reusable surface container with optional header and action slot.
 */
export function Card({
  title,
  subtitle,
  headerAction,
  noPadding = false,
  children,
  className = '',
}) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || headerAction) && (
        <header className="card__header">
          <div>
            {title && <h2 className="card__title">{title}</h2>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </header>
      )}
      <div className={`card__body ${noPadding ? 'card__body--flush' : ''}`.trim()}>
        {children}
      </div>
    </section>
  );
}
