// Responsive image from PRE-GENERATED static WebP variants
// (scripts/gen-webp.mjs → public/media/**/<name>-<w>.webp, widths
// 480/828/1280/1600). No runtime transcoding: next/image's AVIF/WebP
// optimizer collapsed the Render free instance under parallel cold
// requests (apartment audit 2026-12-12 — 502s, 8–20s per image).
// Static files are served straight from disk/CDN cache. Parent must be
// position:relative with a defined aspect/size (.lux-img fills it).
// Non-/media/ URLs (admin uploads via /api/photos/…) keep plain <img>.
// Priority (LCP) images decode synchronously so paint is not deferred
// behind async decode; everything else stays async (Phase 1, 2026-12-13).
interface Props {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

const WIDTHS = [480, 828, 1280, 1600];

export function webpVariant(src: string, w: number): string {
  return src.replace(/\.(jpe?g|png)$/i, `-${w}.webp`);
}

export default function LuxImage({ src, alt, sizes, priority = false, className = '' }: Props) {
  const isStatic = src.startsWith('/media/') && /\.(jpe?g|png)$/i.test(src);
  if (!isStatic) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
        className={`lux-img ${className}`}
      />
    );
  }
  const srcSet = WIDTHS.map((w) => `${webpVariant(src, w)} ${w}w`).join(', ');
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={webpVariant(src, 828)}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      className={`lux-img ${className}`}
    />
  );
}
