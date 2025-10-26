'use client';

import React, { ReactNode } from 'react';
import colors from '@/constants/colors';

interface GradientBackgroundProps {
  children: ReactNode;
}

export default function GradientBackground({ children }: GradientBackgroundProps) {
  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${colors.gradientStart} 0%, ${colors.gradientMiddle} 50%, ${colors.gradientEnd} 100%)`,
        minHeight: '100vh',
        width: '100%',
        position: 'relative',
      }}
    >
      {children}
    </div>
  );
}

