'use client';

import { useIntentions } from '@/contexts/IntentionContext';
import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { BookOpen, TrendingDown } from 'lucide-react';
import React, { useState } from 'react';
import Navigation from '@/components/Navigation';

export default function ReflectionsScreen() {
  const { addReflection, reflections } = useIntentions();
  const [startedOnTime, setStartedOnTime] = useState<boolean | null>(null);
  const [whatHelped, setWhatHelped] = useState('');
  const [resistanceBefore, setResistanceBefore] = useState(5);
  const [resistanceAfter, setResistanceAfter] = useState(5);

  const handleSubmit = () => {
    if (startedOnTime === null) {
      return;
    }

    addReflection({
      date: new Date().toISOString(),
      startedOnTime,
      whatHelped: whatHelped.trim(),
      resistanceBeforeStart: resistanceBefore,
      resistanceAfterStart: resistanceAfter,
    });

    setStartedOnTime(null);
    setWhatHelped('');
    setResistanceBefore(5);
    setResistanceAfter(5);
  };

  const recentReflections = reflections.slice(-5).reverse();

  return (
    <GradientBackground>
      <div style={{ maxHeight: '100vh', overflow: 'auto', paddingBottom: '100px' }}>
        <div style={{ padding: '40px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <BookOpen size={40} color={colors.coral} style={{ margin: '0 auto 12px' }} />
            <h1 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
              Daily Reflection
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary }}>
              2-minute check-in to track your progress
            </p>
          </div>

          <div
            style={{
              backgroundColor: colors.cardBackground,
              borderRadius: '20px',
              padding: '24px',
              marginBottom: '24px',
              border: `1px solid ${colors.cardBorder}`,
              boxShadow: `0 4px 12px ${colors.shadowColor}`,
            }}
          >
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>
                Did you start tasks on time today?
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                {[true, false].map((value) => (
                  <button
                    key={value.toString()}
                    onClick={() => setStartedOnTime(value)}
                    style={{
                      flex: 1,
                      backgroundColor: startedOnTime === value ? colors.coral : colors.white,
                      borderRadius: '12px',
                      padding: '16px',
                      fontSize: '16px',
                      fontWeight: 600,
                      color: startedOnTime === value ? colors.white : colors.textPrimary,
                      border: `2px solid ${startedOnTime === value ? colors.coral : colors.cardBorder}`,
                      cursor: 'pointer',
                    }}
                  >
                    {value ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: colors.cardBorder, marginBottom: '24px' }} />

            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>
                What helped you start?
              </p>
              <textarea
                placeholder="Write a few words..."
                value={whatHelped}
                onChange={(e) => setWhatHelped(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: colors.white,
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '16px',
                  color: colors.textPrimary,
                  minHeight: '80px',
                  border: `1px solid ${colors.cardBorder}`,
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ height: '1px', backgroundColor: colors.cardBorder, marginBottom: '24px' }} />

            <div style={{ marginBottom: '8px' }}>
              <p style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>
                Rate your resistance BEFORE starting
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={`before-${num}`}
                    onClick={() => setResistanceBefore(num)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '16px',
                      backgroundColor: resistanceBefore === num ? colors.coral : colors.white,
                      color: resistanceBefore === num ? colors.white : colors.textSecondary,
                      border: `1px solid ${resistanceBefore === num ? colors.coral : colors.cardBorder}`,
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: colors.textSecondary }}>Low</span>
                <span style={{ fontSize: '12px', color: colors.textSecondary }}>High</span>
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: colors.cardBorder, marginBottom: '24px' }} />

            <div>
              <p style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>
                Rate your resistance AFTER starting
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={`after-${num}`}
                    onClick={() => setResistanceAfter(num)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '16px',
                      backgroundColor: resistanceAfter === num ? colors.coral : colors.white,
                      color: resistanceAfter === num ? colors.white : colors.textSecondary,
                      border: `1px solid ${resistanceAfter === num ? colors.coral : colors.cardBorder}`,
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: colors.textSecondary }}>Low</span>
                <span style={{ fontSize: '12px', color: colors.textSecondary }}>High</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={startedOnTime === null}
            style={{
              width: '100%',
              backgroundColor: colors.coral,
              borderRadius: '16px',
              padding: '18px',
              fontSize: '18px',
              fontWeight: 600,
              color: colors.white,
              border: 'none',
              cursor: startedOnTime === null ? 'not-allowed' : 'pointer',
              opacity: startedOnTime === null ? 0.5 : 1,
              boxShadow: `0 4px 8px ${colors.coral}40`,
            }}
          >
            Save Reflection
          </button>

          {recentReflections.length > 0 && (
            <div style={{ marginTop: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <TrendingDown size={20} color={colors.textSecondary} />
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textSecondary }}>
                  Recent Reflections
                </h2>
              </div>
              {recentReflections.map((reflection) => (
                <div
                  key={reflection.id}
                  style={{
                    backgroundColor: colors.cardBackground,
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '12px',
                    border: `1px solid ${colors.cardBorder}`,
                  }}
                >
                  <p style={{ fontSize: '14px', fontWeight: 600, color: colors.textPrimary, marginBottom: '8px' }}>
                    {new Date(reflection.date).toLocaleDateString()}
                  </p>
                  <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '8px' }}>
                    Before: {reflection.resistanceBeforeStart} → After: {reflection.resistanceAfterStart}
                  </p>
                  {reflection.whatHelped && (
                    <p style={{ fontSize: '14px', color: colors.textPrimary, fontStyle: 'italic' }}>
                      {reflection.whatHelped}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Navigation />
    </GradientBackground>
  );
}

