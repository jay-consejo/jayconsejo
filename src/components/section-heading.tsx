/** A section's heading and its one-line intro, left-aligned on the page grid. */
export function SectionHeading({
  id,
  title,
  intro,
  className = "",
}: {
  id?: string;
  title: string;
  intro?: string;
  className?: string;
}) {
  return (
    <div className={`max-w-2xl ${className}`.trim()}>
      <h2 id={id} className="font-wide text-3xl leading-tight font-light tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-text-secondary">{intro}</p>}
    </div>
  );
}
