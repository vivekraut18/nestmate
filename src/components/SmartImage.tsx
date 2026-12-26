import React, { useState } from 'react';
import { Home } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={`smart-img-fallback ${className || ''}`} aria-label={alt}>
        <Home size={28} strokeWidth={1.6} />
        <span>VStay Space</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};
