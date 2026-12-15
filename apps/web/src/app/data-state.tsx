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
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h3 className="data-state__title">{title}</h3>
        <p className="data-state__description">{description}</p>
      </div>
    </section>
  );
}
