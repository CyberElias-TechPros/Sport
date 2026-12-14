export function DataState({
  eyebrow = 'DATA STATUS',
  title,
  description,
  tone = 'neutral',
}: {
  eyebrow?: string;
  title: string;
  description: string;
  tone?: 'neutral' | 'warning';
}) {
  return (
    <section className={`data-state data-state--${tone}`} aria-label={title}>
      <span className="data-state__icon" aria-hidden="true">
        {tone === 'warning' ? '!' : '·'}
      </span>
      <div>
        <p className="data-state__eyebrow">{eyebrow}</p>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </section>
  );
}
