import { useState } from 'react';
import { Package } from 'lucide-react';

interface AssetThumbProps {
  src: string;
  alt: string;
  size?: 'sm' | 'md';
}

export function AssetThumb({ src, alt, size = 'md' }: AssetThumbProps) {
  const [failed, setFailed] = useState(false);
  const sizeClass = size === 'sm' ? 'h-10 w-10' : 'h-11 w-11';

  if (failed || !src) {
    return (
      <div
        className={`${sizeClass} shrink-0 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-500`}
        aria-hidden="true"
      >
        <Package className="h-4 w-4" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100`}
    />
  );
}
