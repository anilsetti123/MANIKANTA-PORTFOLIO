import { useEffect, useState, type CSSProperties } from 'react';

interface SmartImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  decorative?: boolean;
  tone?: 'dark' | 'transparent';
}

export function SmartImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  style,
  fallbackLabel,
  loading = 'lazy',
  decoding = 'async',
  decorative = false,
  tone = 'dark',
}: SmartImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading',
  );

  useEffect(() => {
    setCurrentSrc(src);
    setStatus('loading');
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    setStatus('error');
  };

  if (status === 'error') {
    if (decorative) {
      return null;
    }
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Media unavailable'}
        className={`flex flex-col items-center justify-center text-center px-4 py-6 border border-[#D7E2EA]/20 bg-[#151518] text-[#D7E2EA]/75 ${className}`}
        style={style}
      >
        <span className="text-xs uppercase tracking-[0.14em] font-medium">
          {fallbackLabel || alt || 'Preview unavailable'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={decorative ? '' : alt}
      aria-hidden={decorative ? true : undefined}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding={decoding}
      onLoad={() => setStatus('loaded')}
      onError={handleError}
      className={`${className} ${
        status === 'loading' && tone === 'dark' ? 'bg-[#17171b]' : ''
      } transition-opacity duration-300 ${
        status === 'loaded' ? 'opacity-100' : 'opacity-90'
      }`}
      style={{ filter: 'saturate(1) contrast(1)', ...style }}
    />
  );
}
