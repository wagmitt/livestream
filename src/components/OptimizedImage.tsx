'use client';

import Image, { ImageProps } from 'next/image';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

type OptimizedImageProps = Omit<ImageProps, 'onLoadingComplete'> & {
  fallback?: string;
  lowQualitySrc?: string;
  aspectRatio?: string;
};

export default function OptimizedImage({
  src,
  alt,
  fallback = '/placeholder.svg',
  lowQualitySrc,
  className,
  aspectRatio = 'aspect-square',
  ...props
}: OptimizedImageProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [blurDataURL, setBlurDataURL] = useState<string | undefined>(undefined);

  // Generate low quality placeholder if not provided
  useEffect(() => {
    if (lowQualitySrc) {
      setBlurDataURL(lowQualitySrc);
    } else if (typeof src === 'string' && src.startsWith('http')) {
      // For remote images, create a simple blur color
      setBlurDataURL(
        `data:image/svg+xml;base64,${btoa(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 5" width="8" height="5"><rect width="8" height="5" fill="#e5e7eb"/></svg>`
        )}`
      );
    }
  }, [src, lowQualitySrc]);

  return (
    <div className={cn('relative overflow-hidden', aspectRatio, className)}>
      {loading && blurDataURL && (
        <div
          className="absolute inset-0 bg-gray-100 animate-pulse"
          style={{
            backgroundImage: `url(${blurDataURL})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(20px)',
            transform: 'scale(1.2)',
          }}
        />
      )}

      <Image
        src={error ? fallback : src}
        alt={alt}
        fill={!props.width && !props.height}
        sizes={props.sizes || '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
        quality={props.quality || 75}
        priority={props.priority}
        placeholder={blurDataURL ? 'blur' : 'empty'}
        blurDataURL={blurDataURL}
        className={cn(
          'object-cover transition-opacity duration-500',
          loading ? 'opacity-0' : 'opacity-100'
        )}
        onLoad={() => setLoading(false)}
        onError={() => setError(true)}
        {...props}
      />
    </div>
  );
}
