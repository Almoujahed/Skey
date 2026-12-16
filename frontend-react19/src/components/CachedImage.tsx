import { useState, useEffect, ImgHTMLAttributes } from 'react';

interface CachedImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  thumbnailUrl?: string | null;
  mediumUrl?: string | null;
  largeUrl?: string | null;
  fallbackSrc?: string;
  lazy?: boolean;
}

export default function CachedImage({
  src,
  alt,
  thumbnailUrl,
  mediumUrl,
  largeUrl,
  fallbackSrc,
  lazy = true,
  className,
  ...props
}: CachedImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setHasError(false);
  }, [src]);

  const handleError = () => {
    if (!hasError && fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      setHasError(true);
    }
  };

  // Build srcSet if we have multiple sizes
  const srcSet = [mediumUrl, largeUrl]
    .filter(Boolean)
    .map((url, index) => `${url} ${index === 0 ? '600w' : '1200w'}`)
    .join(', ');

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      srcSet={srcSet || undefined}
      sizes="(max-width: 768px) 300px, 600px"
      onError={handleError}
      className={className}
      {...props}
    />
  );
}
