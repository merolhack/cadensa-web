'use client';

import React, { useRef } from 'react';
import { trackVideoPlayed } from '@/lib/telemetry';

interface TrackedTechniqueVideoProps {
  techniqueId: string;
  techniqueName: string;
  variant: 'demo' | 'tutorial';
  src: string;
  poster?: string;
  title: string;
  className?: string;
}

export const TrackedTechniqueVideo: React.FC<TrackedTechniqueVideoProps> = ({
  techniqueId,
  techniqueName,
  variant,
  src,
  poster,
  title,
  className,
}) => {
  const hasTrackedRef = useRef(false);

  const handlePlay = () => {
    if (hasTrackedRef.current) return;
    hasTrackedRef.current = true;
    trackVideoPlayed(techniqueId, techniqueName, false, variant, 'detail_page');
  };

  return (
    <video
      src={src}
      poster={poster}
      controls
      preload="metadata"
      playsInline
      onPlay={handlePlay}
      className={className}
      title={title}
    />
  );
};
