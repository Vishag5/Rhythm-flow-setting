'use client';

import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useRouter } from 'next/navigation';
import { Brain, Pause, Heart } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';

export default function MindfulnessHub() {
  const router = useRouter();
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    setFadeIn(true);
  }, []);

  const activities = [
    {
      id: 'focus',
      title: "Can't Get Started?",
      description: '60 seconds to find your flow',
      icon: Brain,
      color: colors.coral,
      route: '/mindfulness/focus',
    },
    {
      id: 'pause',
      title: 'Overwhelmed?',
      description: '15 seconds to a calm reset',
      icon: Pause,
      color: '#7986cb',
      route: '/mindfulness/pause',
    },
    {
      id: 'emotion',
      title: "Feeling guilty or ashamed?",
      description: '1 gentle step to forgive yourself',
      icon: Heart,
      color: '#ff8a65',
      route: '/mindfulness/emotion',
    },
  ];

  return (
    <GradientBackground>
      <div style={{ maxHeight: '100vh', overflow: 'auto', paddingBottom: '100px' }}>
        <div style={{ padding: '40px 20px', opacity: fadeIn ? 1 : 0, transition: 'opacity 0.6s' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <Brain size={40} color={colors.coral} style={{ margin: '0 auto 12px' }} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
              You are doing fine
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary }}>
              Pick what you need right now
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
            {activities.map((activity) => {
              const Icon = activity.icon;
              return (
                <div
                  key={activity.id}
                  onClick={() => router.push(activity.route)}
                  style={{
                    backgroundColor: colors.cardBackground,
                    borderRadius: '20px',
                    padding: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    border: `1px solid ${colors.cardBorder}`,
                    cursor: 'pointer',
                    boxShadow: `0 4px 12px ${colors.shadowColor}`,
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '16px',
                      backgroundColor: `${activity.color}20`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={32} color={activity.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.textPrimary, marginBottom: '4px' }}>
                      {activity.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '20px' }}>
                      {activity.description}
                    </p>
                  </div>
                  <span style={{ fontSize: '24px', color: colors.textSecondary }}>→</span>
                </div>
              );
            })}
          </div>

          <div
            style={{
              backgroundColor: `${colors.coral}15`,
              borderRadius: '16px',
              padding: '20px',
              border: `1px solid ${colors.coral}30`,
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
              💡 Tip
            </h3>
            <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '20px' }}>
              Use these tools anytime you feel stuck, overwhelmed, or need to reset your focus. Each session takes less than 2 minutes.
            </p>
          </div>
        </div>
      </div>
      <Navigation />
    </GradientBackground>
  );
}

