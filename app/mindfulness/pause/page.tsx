'use client';

import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useMindfulness } from '@/contexts/MindfulnessContext';
import { useTasks } from '@/contexts/TaskContext';
import { useRouter } from 'next/navigation';
import { Pause } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

type SessionPhase = 'intro' | 'breathing' | 'complete';

export default function PauseScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<SessionPhase>('intro');
  const [timeLeft, setTimeLeft] = useState(15);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState(3);
  const [scale, setScale] = useState(0.7);
  const [isPaused, setIsPaused] = useState(false);
  const [tinyStep, setTinyStep] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const breathCycleStartRef = useRef<number>(0);
  const { addPauseSession } = useMindfulness();
  const { setIsTimerRunning } = useTasks();

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setIsTimerRunning(false);
    };
  }, [setIsTimerRunning]);

  // Breathing animation loop
  useEffect(() => {
    if (phase === 'breathing' && !isPaused) {
      breathCycleStartRef.current = Date.now();

      const animate = () => {
        const now = Date.now();
        const cycleElapsed = now - breathCycleStartRef.current;
        
        // Each breath phase is 3 seconds (3000ms)
        const breathDuration = 3000;
        const currentCycleTime = cycleElapsed % (breathDuration * 2); // 6 seconds total cycle
        
        // Determine current breath phase
        const isInhaling = currentCycleTime < breathDuration;
        const newBreathPhase = isInhaling ? 'inhale' : 'exhale';
        
        // Calculate progress within current phase (0 to 1)
        const phaseProgress = isInhaling 
          ? currentCycleTime / breathDuration
          : (currentCycleTime - breathDuration) / breathDuration;
        
        // Update breath count (3, 2, 1)
        const secondsInPhase = Math.floor(phaseProgress * 3);
        const newCount = 3 - secondsInPhase;
        
        // Update states
        setBreathPhase(newBreathPhase);
        setBreathCount(Math.max(1, Math.min(3, newCount)));
        
        // Animate scale with smooth easing
        // Inhale: 0.7 → 1.0, Exhale: 1.0 → 0.7
        const easeInOut = (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        const easedProgress = easeInOut(phaseProgress);
        
        const minScale = 0.7;
        const maxScale = 1.0;
        const newScale = isInhaling 
          ? minScale + (maxScale - minScale) * easedProgress
          : maxScale - (maxScale - minScale) * easedProgress;
        
        setScale(newScale);
        
        animationFrameRef.current = requestAnimationFrame(animate);
      };

      animationFrameRef.current = requestAnimationFrame(animate);

      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }
  }, [phase, isPaused]);

  const startSession = () => {
    setPhase('breathing');
    setTimeLeft(15);
    setIsPaused(false);
    setIsTimerRunning(true);
    setBreathPhase('inhale');
    setBreathCount(3);
    setScale(0.7);
    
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
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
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
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsTimerRunning(false);
    router.back();
  };

  const handleComplete = () => {
    addPauseSession();
    setIsTimerRunning(false);
    router.back();
  };

  const handleStartTask = () => {
    if (tinyStep) {
      addPauseSession();
      setIsTimerRunning(false);
      router.push(`/start-small?task=${encodeURIComponent(tinyStep)}`);
    }
  };

  const renderContent = () => {
    switch (phase) {
      case 'intro':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
            <Pause size={80} color="#7986cb" />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Pause / STOP
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              Take a quick 15-second break to reset your focus with guided breathing
            </p>
            <button
              onClick={startSession}
              style={{
                backgroundColor: '#7986cb',
                borderRadius: '16px',
                padding: '18px 48px',
                minWidth: '200px',
                fontSize: '18px',
                fontWeight: 600,
                color: colors.white,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 8px rgba(121, 134, 203, 0.3)',
              }}
            >
              Start Pause
            </button>
          </div>
        );

      case 'breathing':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', width: '100%', maxWidth: '400px' }}>
            <div
              style={{
                width: '200px',
                height: '200px',
                borderRadius: '100px',
                backgroundColor: '#7986cb20',
                border: '4px solid #7986cb',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(121, 134, 203, 0.3)',
                transform: isPaused ? 'scale(0.85)' : `scale(${scale})`,
              }}
            >
              <span style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
                {isPaused ? 'Paused' : (breathPhase === 'inhale' ? 'Inhale' : 'Exhale')}
              </span>
              <span style={{ fontSize: '48px', fontWeight: 700, color: '#7986cb' }}>
                {isPaused ? '—' : breathCount}
              </span>
            </div>
            <p style={{ fontSize: '14px', color: colors.textSecondary, marginTop: '8px' }}>
              {timeLeft} second{timeLeft !== 1 ? 's' : ''} remaining
            </p>
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '32px' }}>
              {isPaused ? (
                <>
                  <button
                    onClick={handleResume}
                    style={{
                      width: '100%',
                      backgroundColor: '#7986cb',
                      borderRadius: '16px',
                      padding: '18px',
                      fontSize: '18px',
                      fontWeight: 600,
                      color: colors.white,
                      border: 'none',
                      cursor: 'pointer',
                      boxShadow: '0 4px 8px rgba(121, 134, 203, 0.3)',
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
                </>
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
          </div>
        );

      case 'complete':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', maxWidth: '400px', width: '100%' }}>
            <Pause size={80} color={colors.success} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Nice Pause
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px', marginBottom: '8px' }}>
              You&apos;ve reset your focus. Ready to continue?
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
                backgroundColor: '#7986cb',
                borderRadius: '16px',
                padding: '18px',
                fontSize: '18px',
                fontWeight: 600,
                color: colors.white,
                border: 'none',
                cursor: tinyStep ? 'pointer' : 'not-allowed',
                opacity: tinyStep ? 1 : 0.5,
                boxShadow: '0 4px 8px rgba(121, 134, 203, 0.3)',
              }}
            >
              Do it for 2 minutes
            </button>
            <button
              onClick={handleComplete}
              style={{
                padding: '16px',
                fontSize: '16px',
                color: colors.textSecondary,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Skip and return to hub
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


