'use client';

import { useTasks } from '@/contexts/TaskContext';
import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useRouter, useParams } from 'next/navigation';
import { CheckCircle2, Clock, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export default function TaskTimerScreen() {
  const params = useParams();
  const id = params.id as string;
  const { goals, startSession, completeSession, setIsTimerRunning } = useTasks();
  const router = useRouter();

  const goal = goals.find(g => g.id === id);
  const [timeLeft, setTimeLeft] = useState(120);
  const [isRunning, setIsRunning] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            // Move state updates outside the render cycle
            setTimeout(() => {
              setIsTimerRunning(false);
              setShowCompletion(true);
            }, 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, setIsTimerRunning]);

  if (!goal) {
    return (
      <GradientBackground>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', padding: '20px' }}>
          <p style={{ fontSize: '18px', color: colors.error, textAlign: 'center', marginTop: '40px' }}>
            Goal not found
          </p>
          <button
            onClick={() => router.back()}
            style={{
              backgroundColor: colors.coral,
              borderRadius: '12px',
              padding: '16px 32px',
              fontSize: '16px',
              fontWeight: 600,
              color: colors.white,
              border: 'none',
              cursor: 'pointer',
              marginTop: '20px',
            }}
          >
            Go Back
          </button>
        </div>
      </GradientBackground>
    );
  }

  const handleStart = () => {
    const session = startSession(goal.id);
    setCurrentSessionId(session.id);
    setIsRunning(true);
    setIsTimerRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
    setIsTimerRunning(false);
  };

  const handleResume = () => {
    setIsRunning(true);
    setIsTimerRunning(true);
  };

  const handleExtend = () => {
    setTimeLeft(prev => prev + 300);
    setShowCompletion(false);
    setIsRunning(true);
    setIsTimerRunning(true);
  };

  const handleComplete = () => {
    if (currentSessionId) {
      completeSession(currentSessionId, showCompletion && timeLeft === 0);
    }
    setIsTimerRunning(false);
    router.back();
  };

  const handleCancel = () => {
    setIsTimerRunning(false);
    router.back();
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (showCompletion) {
    return (
      <GradientBackground>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '20px' }}>
          <button
            onClick={handleCancel}
            style={{
              alignSelf: 'flex-end',
              padding: '8px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <X size={24} color={colors.textPrimary} />
          </button>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <CheckCircle2 size={80} color={colors.success} />
            <h1 style={{ fontSize: '36px', fontWeight: 700, color: colors.textPrimary, marginTop: '24px', marginBottom: '12px' }}>
              Time&apos;s Up!
            </h1>
            <p style={{ fontSize: '18px', color: colors.textSecondary, textAlign: 'center', marginBottom: '32px' }}>
              You showed up — that counts.
            </p>
            <p style={{ fontSize: '22px', fontWeight: 600, color: colors.textPrimary, textAlign: 'center', marginBottom: '48px' }}>
              {goal.title}
            </p>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                onClick={handleExtend}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  backgroundColor: colors.coral,
                  borderRadius: '16px',
                  padding: '20px',
                  fontSize: '20px',
                  fontWeight: 600,
                  color: colors.white,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: `0 4px 8px ${colors.coral}40`,
                }}
              >
                <Clock size={20} />
                Keep 5 min
              </button>
              <button
                onClick={handleComplete}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  backgroundColor: colors.success,
                  borderRadius: '16px',
                  padding: '20px',
                  fontSize: '20px',
                  fontWeight: 600,
                  color: colors.white,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: `0 4px 8px ${colors.success}40`,
                }}
              >
                <CheckCircle2 size={20} />
                Done
              </button>
            </div>
          </div>
        </div>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '20px' }}>
        <button
          onClick={handleCancel}
          style={{
            alignSelf: 'flex-end',
            padding: '8px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <X size={24} color={colors.textPrimary} />
        </button>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center', paddingTop: '40px', paddingBottom: '40px' }}>
          <div style={{ textAlign: 'center', padding: '0 20px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '12px' }}>
              {goal.title}
            </h2>
            <p style={{ fontSize: '18px', color: colors.textSecondary }}>
              {goal.tinyStep}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
              style={{
                width: '240px',
                height: '240px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: '240px',
                  height: '240px',
                  borderRadius: '120px',
                  border: `8px solid ${isRunning ? colors.coral : colors.cardBorder}`,
                }}
              />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '72px', fontWeight: 700, color: colors.textPrimary }}>
                  {minutes}:{seconds.toString().padStart(2, '0')}
                </div>
                <div style={{ fontSize: '18px', color: colors.textSecondary, marginTop: '8px' }}>
                  {isRunning ? 'remaining' : 'ready'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ width: '100%', padding: '0 20px' }}>
            {!isRunning && timeLeft === 120 ? (
              <button
                onClick={handleStart}
                style={{
                  width: '100%',
                  backgroundColor: colors.coral,
                  borderRadius: '16px',
                  padding: '20px',
                  fontSize: '20px',
                  fontWeight: 600,
                  color: colors.white,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: `0 4px 8px ${colors.coral}40`,
                }}
              >
                Start Task
              </button>
            ) : !isRunning ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button
                  onClick={handleResume}
                  style={{
                    width: '100%',
                    backgroundColor: colors.coral,
                    borderRadius: '16px',
                    padding: '20px',
                    fontSize: '20px',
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
                    padding: '20px',
                    fontSize: '20px',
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
                  padding: '20px',
                  fontSize: '20px',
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
          </div>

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
    </GradientBackground>
  );
}

