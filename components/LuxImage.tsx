// Responsive image via next/image (srcset/sizes, AVIF/WebP, lazy by
// default). Parent must be position:relative with a defined aspect/size.
// External or API-served URLs that the optimizer cannot handle fall back
// to a plain <img> with the same cover behaviour.
import Image from 'next/image';

interface Props {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export default function LuxImage({ src, alt, sizes, priority = false, className = '' }: Props) {
  if (!src.startsWith('/media/')) {
    // Admin uploads (/api/photos/…) and any non-static URL: keep the
    // original delivery path, still lazy + async-decoded.
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`lux-img ${className}`}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      className={`lux-img ${className}`}
    />
  );
}
