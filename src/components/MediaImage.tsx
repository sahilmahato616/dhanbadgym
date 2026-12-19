import React, { useState } from 'react';
import { Dumbbell } from 'lucide-react';

interface MediaImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#111111] via-[#080808] to-[#1A0508] border border-white/10 text-center p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Dumbbell className="w-8 h-8 text-[#E50920] mb-3" />
        <span className="font-display text-sm uppercase tracking-wider text-white">
          {fallbackTitle || alt}
        </span>
        <span className="text-xs text-[#C7C7C7] mt-1">DHANBAD GYM – WORLD CLASS</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
