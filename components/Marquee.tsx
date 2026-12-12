// Elegant brand marquee band (visible-motion pass 2026-12-12).
// Pure CSS animation, pause on hover/focus, fully static under
// prefers-reduced-motion. Duplicate track is aria-hidden; the band
// itself is decorative brand words / real building names only.
export default function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <span className="mx-marquee-row" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span key={i} className="mx-marquee-item">
          {item}
          <span className="mx-marquee-dot" aria-hidden="true">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="mx-marquee" dir="ltr">
      <div className="mx-marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
