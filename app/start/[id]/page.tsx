'use client';

import { useIntentions } from '@/contexts/IntentionContext';
import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useRouter, useParams } from 'next/navigation';
import { Zap, CheckCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export default function StartTaskScreen() {
  const params = useParams();
  const id = params.id as string;
  const { intentions, markIntentionCompleted } = useIntentions();
  const router = useRouter();
  const [countdown, setCountdown] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [scale, setScale] = useState(0);

  const intention = intentions.find((i) => i.id === id);

  useEffect(() => {
    setScale(1);
  }, []);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isActive]);

  if (!intention) {
    return (
      <GradientBackground>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', padding: '20px' }}>
          <p style={{ fontSize: '18px', color: colors.error, textAlign: 'center' }}>
            Intention not found
          </p>
        </div>
      </GradientBackground>
    );
  }

  const handleStart = () => {
    setIsActive(true);
  };

  const handleKeepGoing = () => {
    markIntentionCompleted(id);
    setIsCompleted(true);
    setTimeout(() => {
      router.back();
    }, 2000);
  };

  const handleStop = () => {
    router.back();
  };

  return (
    <GradientBackground>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '20px', opacity: scale, transition: 'opacity 0.4s' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {!isCompleted ? (
            <>
              <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <Zap size={56} color={colors.coral} style={{ margin: '0 auto 16px' }} />
                <h1 style={{ fontSize: '36px', fontWeight: 700, color: colors.textPrimary }}>
                  60-Second Start
                </h1>
              </div>

              <div
                style={{
                  backgroundColor: colors.cardBackground,
                  borderRadius: '20px',
                  padding: '24px',
                  marginBottom: '32px',
                  border: `1px solid ${colors.cardBorder}`,
                  boxShadow: `0 4px 12px ${colors.shadowColor}`,
                }}
              >
                <p style={{ fontSize: '14px', fontWeight: 700, color: colors.coral, marginBottom: '8px', letterSpacing: '1px' }}>
                  IF
                </p>
                <p style={{ fontSize: '18px', color: colors.textPrimary, lineHeight: '26px' }}>
                  {intention.ifCondition}
                </p>
                <div style={{ height: '1px', backgroundColor: colors.cardBorder, margin: '16px 0' }} />
                <p style={{ fontSize: '14px', fontWeight: 700, color: colors.coral, marginBottom: '8px', letterSpacing: '1px' }}>
                  THEN
                </p>
                <p style={{ fontSize: '18px', color: colors.textPrimary, lineHeight: '26px' }}>
                  {intention.thenAction}
                </p>
              </div>

              {!isActive ? (
                <div style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '22px', fontWeight: 600, color: colors.textPrimary, marginBottom: '12px', textAlign: 'center' }}>
                    Ready to build momentum?
                  </h2>
                  <p style={{ fontSize: '16px', color: colors.textSecondary, textAlign: 'center', lineHeight: '24px' }}>
                    Click start and commit for 60 seconds. Studies show starting is the hardest part – once you begin, resistance drops dramatically.
                  </p>
                </div>
              ) : (
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                  <div
                    style={{
                      fontSize: '96px',
                      fontWeight: 700,
                      color: colors.coral,
                      transform: `scale(${isActive ? 1.05 : 1})`,
                      transition: 'transform 0.8s ease-in-out',
                    }}
                  >
                    {countdown}
                  </div>
                  <p style={{ fontSize: '20px', color: colors.textSecondary }}>
                    seconds
                  </p>
                  {countdown === 0 && (
                    <p style={{ fontSize: '24px', fontWeight: 600, color: colors.textPrimary, marginTop: '24px' }}>
                      Keep going?
                    </p>
                  )}
                </div>
              )}

              {!isActive ? (
                <button
                  onClick={handleStart}
                  style={{
                    width: '100%',
                    backgroundColor: colors.coral,
                    borderRadius: '16px',
                    padding: '20px',
                    fontSize: '20px',
                    fontWeight: 700,
                    color: colors.white,
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: `0 4px 12px ${colors.coral}40`,
                  }}
                >
                  Start Task
                </button>
              ) : countdown === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button
                    onClick={handleKeepGoing}
                    style={{
                      width: '100%',
                      backgroundColor: colors.success,
                      borderRadius: '16px',
                      padding: '20px',
                      fontSize: '20px',
                      fontWeight: 700,
                      color: colors.white,
                      border: 'none',
                      cursor: 'pointer',
                      boxShadow: `0 4px 8px ${colors.success}40`,
                    }}
                  >
                    Yes, Keep Going!
                  </button>
                  <button
                    onClick={handleStop}
                    style={{
                      width: '100%',
                      backgroundColor: colors.cardBackground,
                      borderRadius: '16px',
                      padding: '16px',
                      fontSize: '16px',
                      fontWeight: 600,
                      color: colors.textSecondary,
                      border: `1px solid ${colors.cardBorder}`,
                      cursor: 'pointer',
                    }}
                  >
                    Stop for Now
                  </button>
                </div>
              ) : (
                <p style={{ fontSize: '18px', color: colors.textSecondary, textAlign: 'center', fontStyle: 'italic' }}>
                  Stay focused...
                </p>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', paddingTop: '60px', paddingBottom: '60px' }}>
              <CheckCircle size={80} color={colors.success} style={{ margin: '0 auto 24px' }} />
              <h1 style={{ fontSize: '48px', fontWeight: 700, color: colors.textPrimary, marginBottom: '16px' }}>
                Amazing!
              </h1>
              <p style={{ fontSize: '18px', color: colors.textSecondary, lineHeight: '26px', maxWidth: '320px', margin: '0 auto' }}>
                You started and kept going. That&apos;s how momentum is built.
              </p>
            </div>
          )}
        </div>
      </div>
    </GradientBackground>
  );
}

