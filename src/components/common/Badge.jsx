import './Badge.css';

/**
 * Reusable pill badge for status and metadata tags.
 */
export function Badge({ children, variant = 'neutral' }) {
  return <span className={`badge badge--${variant}`}>{children}</span>;
}
