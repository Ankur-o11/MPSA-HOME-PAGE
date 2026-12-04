import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { getUploadUrl } from '../config/api';

/**
 * Shared institutional School Logo component preserving original aspect ratio.
 * Falls back cleanly to /favicon.svg or crisp GraduationCap icon on failure.
 */
export default function SchoolLogo({
  logoUrl = '',
  alt = 'Maharana Pratap Science Academy Logo',
  size = 24,
  className = '',
  style = {}
}) {
  const [failedSrc, setFailedSrc] = useState('');

  const resolvedUrl = logoUrl ? getUploadUrl(logoUrl) : '';
  const candidateSrc = resolvedUrl || '/favicon.svg';
  const src = failedSrc === candidateSrc ? '' : candidateSrc;

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          ...style
        }}
        onError={() => setFailedSrc(candidateSrc)}
      />
    );
  }

  return <GraduationCap size={size} aria-hidden="true" />;
}
