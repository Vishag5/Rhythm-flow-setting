'use client';

import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useMindfulness } from '@/contexts/MindfulnessContext';
import { useTasks } from '@/contexts/TaskContext';
import { useRouter } from 'next/navigation';
import { Brain } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

type SessionPhase = 'intro' | 'cue' | 'active' | 'complete';

export default function FocusStarter() {
  const router = useRouter();
  const [phase, setPhase] = useState<SessionPhase>('intro');
  const [timeLeft, setTimeLeft] = useState(60);
  const [noticeCount, setNoticeCount] = useState(0);
  const [isExpanding, setIsExpanding] = useState(true);
  const [tinyStep, setTinyStep] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { addFocusSession} = useMindfulness();
  const { setIsTimerRunning } = useTasks();

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setIsTimerRunning(false);
    };
  }, [setIsTimerRunning]);

  // Pulsating animation for active phase
  useEffect(() => {
    if (phase === 'active') {
      const interval = setInterval(() => {
        setIsExpanding(prev => !prev);
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [phase]);

  const startSession = () => {
    setPhase('cue');
    setTimeLeft(10);
    setIsTimerRunning(true);
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          setPhase('active');
          setTimeout(() => {
            setTimeLeft(60);
            startActiveTimer();
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startActiveTimer = () => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          // Move state updates outside the render cycle
          setTimeout(() => {
            setPhase('complete');
            setIsTimerRunning(false);
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };


  const handleCancel = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsTimerRunning(false);
    router.back();
  };

  const handleNoticed = () => {
    setNoticeCount((prev) => prev + 1);
  };

  const handleStartTask = () => {
    if (tinyStep) {
      addFocusSession(noticeCount);
      setIsTimerRunning(false);
      router.push(`/start-small?task=${encodeURIComponent(tinyStep)}`);
    }
  };

  const renderContent = () => {
    switch (phase) {
      case 'intro':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
            <Brain size={80} color={colors.coral} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Focus Starter
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              This 60-second practice helps train your attention. Simply notice when your mind wanders and tap the button.
            </p>
            <button
              onClick={startSession}
              style={{
                backgroundColor: colors.coral,
                borderRadius: '16px',
                padding: '18px 48px',
                minWidth: '200px',
                fontSize: '18px',
                fontWeight: 600,
                color: colors.white,
                border: 'none',
                cursor: 'pointer',
                boxShadow: `0 4px 8px ${colors.coral}40`,
              }}
            >
              Begin
            </button>
          </div>
        );

      case 'cue':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
            <div
              style={{
                width: '160px',
                height: '160px',
                borderRadius: '80px',
                backgroundColor: colors.cardBackground,
                border: `4px solid ${colors.coral}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 12px ${colors.coral}40`,
              }}
            >
              <span style={{ fontSize: '64px', fontWeight: 700, color: colors.textPrimary }}>
                {timeLeft}
              </span>
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Set Your Anchor
            </h2>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              Choose your focus point: <br />
              your breath, ambient sounds, or body sensations
            </p>
          </div>
        );

      case 'active':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', width: '100%', maxWidth: '400px' }}>
            <div
              style={{
                width: '160px',
                height: '160px',
                borderRadius: '80px',
                backgroundColor: colors.cardBackground,
                border: `4px solid ${colors.coral}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 12px ${colors.coral}40`,
                transform: isExpanding ? 'scale(1.08)' : 'scale(1)',
                transition: 'transform 1s ease-in-out',
              }}
            >
              <span style={{ fontSize: '64px', fontWeight: 700, color: colors.textPrimary }}>
                {timeLeft}
              </span>
            </div>
            <button
              onClick={handleNoticed}
              style={{
                backgroundColor: colors.coral,
                borderRadius: '20px',
                padding: '24px 32px',
                fontSize: '18px',
                fontWeight: 700,
                color: colors.white,
                border: 'none',
                cursor: 'pointer',
                boxShadow: `0 4px 8px ${colors.coral}40`,
              }}
            >
              I Noticed Wandering
            </button>
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '4px' }}>
                Times Noticed
              </p>
              <span style={{ fontSize: '48px', fontWeight: 700, color: colors.coral }}>
                {noticeCount}
              </span>
            </div>
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              <button
                onClick={() => {
                  setPhase('complete');
                  setIsTimerRunning(false);
                }}
                style={{
                  width: '100%',
                  backgroundColor: colors.success,
                  borderRadius: '16px',
                  padding: '18px',
                  fontSize: '18px',
                  fontWeight: 600,
                  color: colors.white,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: `0 4px 8px ${colors.success}40`,
                }}
              >
                Finish Early
              </button>
              <button
                onClick={handleCancel}
                style={{
                  padding: '16px',
                  fontSize: '16px',
                  color: colors.textSecondary,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', maxWidth: '400px', width: '100%' }}>
            <Brain size={80} color={colors.success} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Nice Rep!
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px', marginBottom: '8px' }}>
              You noticed {noticeCount} {noticeCount === 1 ? 'time' : 'times'}.
            </p>
            <h2 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginTop: '16px' }}>
              Now take a tiny step
            </h2>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              What&apos;s one small thing you can do for 2 minutes?
            </p>
            <textarea
              value={tinyStep}
              onChange={(e) => setTinyStep(e.target.value)}
              placeholder="e.g., Open my thesis document"
              style={{
                width: '100%',
                backgroundColor: colors.cardBackground,
                borderRadius: '16px',
                padding: '16px',
                fontSize: '16px',
                color: colors.textPrimary,
                border: `1px solid ${colors.cardBorder}`,
                minHeight: '100px',
                resize: 'vertical',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
            <button
              onClick={handleStartTask}
              disabled={!tinyStep}
              style={{
                width: '100%',
                backgroundColor: colors.coral,
                borderRadius: '16px',
                padding: '18px',
                fontSize: '18px',
                fontWeight: 600,
                color: colors.white,
                border: 'none',
                cursor: tinyStep ? 'pointer' : 'not-allowed',
                opacity: tinyStep ? 1 : 0.5,
                boxShadow: `0 4px 8px ${colors.coral}40`,
              }}
            >
              Do it for 2 minutes
            </button>
          </div>
        );
    }
  };

  return (
    <GradientBackground>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '20px' }}>
        {renderContent()}
      </div>
    </GradientBackground>
  );
}

