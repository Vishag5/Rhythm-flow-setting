'use client';

import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useMindfulness } from '@/contexts/MindfulnessContext';
import { useIntentions } from '@/contexts/IntentionContext';
import { useTasks } from '@/contexts/TaskContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Play } from 'lucide-react';
import React, { useEffect, useRef, useState, Suspense } from 'react';

type TimerPhase = 'ready' | 'running' | 'complete';

function StartSmallTimerContent() {
  const searchParams = useSearchParams();
  const emotionSessionId = searchParams.get('emotionSessionId');
  const task = searchParams.get('task');
  const router = useRouter();
  
  const [phase, setPhase] = useState<TimerPhase>('ready');
  const [timeLeft, setTimeLeft] = useState(120);
  const [isExpanding, setIsExpanding] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const { markEmotionSessionCompleted } = useMindfulness();
  const { getTodayIntentions } = useIntentions();
  const { setIsTimerRunning } = useTasks();

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setIsTimerRunning(false);
    };
  }, [setIsTimerRunning]);

  // Animation: toggle between expanding and contracting every second
  useEffect(() => {
    if (phase === 'running') {
      const interval = setInterval(() => {
        setIsExpanding(prev => !prev);
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [phase]);

  const startTimer = () => {
    setPhase('running');
    setIsPaused(false);
    setIsTimerRunning(true);
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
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

  const handlePause = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsPaused(true);
    setIsTimerRunning(false);
  };

  const handleResume = () => {
    setIsPaused(false);
    setIsTimerRunning(true);
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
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

  const handleComplete = () => {
    if (emotionSessionId) {
      markEmotionSessionCompleted(emotionSessionId);
    }
    setIsTimerRunning(false);
    router.back();
  };

  const handleKeepGoing = () => {
    setTimeLeft(300); // 5 minutes
    setPhase('running');
    setIsPaused(false);
    setIsTimerRunning(true);
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const nextIntention = getTodayIntentions()[0];

  const renderContent = () => {
    switch (phase) {
      case 'ready':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
            <Play size={80} color={colors.coral} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Start Small
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              {task
                ? `Work on: ${task}`
                : nextIntention
                ? `Work on: ${nextIntention.thenAction}`
                : 'Work on your task for just 2 minutes'}
            </p>
            <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '20px', maxWidth: '300px' }}>
              Starting is often the hardest part. Just 2 minutes to build momentum.
            </p>
            <button
              onClick={startTimer}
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
              Start Timer
            </button>
          </div>
        );

      case 'running':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', width: '100%', maxWidth: '400px' }}>
              <div
              style={{
                width: '200px',
                height: '200px',
                borderRadius: '100px',
                backgroundColor: colors.cardBackground,
                border: `6px solid ${colors.coral}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 8px 16px ${colors.coral}40`,
                transform: isPaused ? 'scale(1)' : (isExpanding ? 'scale(1.08)' : 'scale(1)'),
                transition: 'transform 1s ease-in-out',
              }}
            >
              <span style={{ fontSize: '56px', fontWeight: 700, color: colors.textPrimary }}>
                {formatTime(timeLeft)}
              </span>
            </div>
            <h2 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary }}>
              {isPaused ? 'Paused' : 'Keep going!'}
            </h2>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              {isPaused ? 'Take a breath, then resume when ready' : 'You\'re building momentum with each second'}
            </p>
            {isPaused ? (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button
                  onClick={handleResume}
                  style={{
                    width: '100%',
                    backgroundColor: colors.coral,
                    borderRadius: '16px',
                    padding: '18px',
                    fontSize: '18px',
                    fontWeight: 600,
                    color: colors.white,
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: `0 4px 8px ${colors.coral}40`,
                  }}
                >
                  Resume
                </button>
                <button
                  onClick={handleComplete}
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
              </div>
            ) : (
              <button
                onClick={handlePause}
                style={{
                  width: '100%',
                  backgroundColor: colors.warning,
                  borderRadius: '16px',
                  padding: '18px',
                  fontSize: '18px',
                  fontWeight: 600,
                  color: colors.white,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: `0 4px 8px ${colors.warning}40`,
                }}
              >
                Pause
              </button>
            )}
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
        );

      case 'complete':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
            <CheckCircle size={80} color={colors.success} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Amazing!
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              You started! That&apos;s often the hardest part.
            </p>
            <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '20px', maxWidth: '300px' }}>
              Want to keep the momentum going?
            </p>
            <button
              onClick={handleKeepGoing}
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
              Keep Going
            </button>
            <button
              onClick={handleComplete}
              style={{
                backgroundColor: colors.cardBackground,
                borderRadius: '16px',
                padding: '18px 48px',
                minWidth: '200px',
                fontSize: '18px',
                fontWeight: 600,
                color: colors.textPrimary,
                border: `1px solid ${colors.cardBorder}`,
                cursor: 'pointer',
              }}
            >
              Done for Now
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

export default function StartSmallTimer() {
  return (
    <Suspense fallback={
      <GradientBackground>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
          <div style={{ fontSize: '18px', color: colors.textSecondary }}>Loading...</div>
        </div>
      </GradientBackground>
    }>
      <StartSmallTimerContent />
    </Suspense>
  );
}

