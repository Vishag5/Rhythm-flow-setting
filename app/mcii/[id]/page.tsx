'use client';

import { useIntentions } from '@/contexts/IntentionContext';
import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useRouter, useParams } from 'next/navigation';
import { Brain, Sparkles } from 'lucide-react';
import React, { useState } from 'react';

export default function MCIIScreen() {
  const params = useParams();
  const id = params.id as string;
  const { intentions, updateIntention } = useIntentions();
  const router = useRouter();
  const [wish, setWish] = useState('');
  const [outcome, setOutcome] = useState('');
  const [obstacle, setObstacle] = useState('');
  const [plan, setPlan] = useState('');

  const intention = intentions.find((i) => i.id === id);

  if (!intention) {
    return (
      <GradientBackground>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
          <p style={{ fontSize: '18px', color: colors.error, textAlign: 'center' }}>
            Intention not found
          </p>
        </div>
      </GradientBackground>
    );
  }

  const handleSave = () => {
    updateIntention(id, {
      mcii: {
        wish: wish.trim(),
        outcome: outcome.trim(),
        obstacle: obstacle.trim(),
        plan: plan.trim(),
      },
    });
    router.push(`/start/${id}`);
  };

  const handleSkip = () => {
    router.push(`/start/${id}`);
  };

  return (
    <GradientBackground>
      <div style={{ maxHeight: '100vh', overflow: 'auto', paddingBottom: '40px' }}>
        <div style={{ padding: '40px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <Brain size={48} color={colors.coral} style={{ margin: '0 auto 16px' }} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
              Mental Contrasting
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary }}>
              Prime your motivation with MCII technique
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
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <Sparkles size={18} color={colors.coral} />
                <label style={{ fontSize: '16px', fontWeight: 700, color: colors.coral, letterSpacing: '0.5px' }}>
                  Wish
                </label>
              </div>
              <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '12px', fontStyle: 'italic' }}>
                What do you want to get done?
              </p>
              <textarea
                placeholder="e.g., Make progress on my thesis"
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                style={{
                  width: '100%',
                  fontSize: '16px',
                  color: colors.textPrimary,
                  padding: '12px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  outline: 'none',
                  minHeight: '40px',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ height: '1px', backgroundColor: colors.cardBorder, marginBottom: '20px' }} />

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '16px', fontWeight: 700, color: colors.coral, marginBottom: '4px', letterSpacing: '0.5px' }}>
                Outcome
              </label>
              <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '12px', fontStyle: 'italic' }}>
                Why does it matter?
              </p>
              <textarea
                placeholder="e.g., I'll feel accomplished and closer to graduation"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                style={{
                  width: '100%',
                  fontSize: '16px',
                  color: colors.textPrimary,
                  padding: '12px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  outline: 'none',
                  minHeight: '40px',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ height: '1px', backgroundColor: colors.cardBorder, marginBottom: '20px' }} />

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '16px', fontWeight: 700, color: colors.coral, marginBottom: '4px', letterSpacing: '0.5px' }}>
                Obstacle
              </label>
              <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '12px', fontStyle: 'italic' }}>
                What might stop you?
              </p>
              <textarea
                placeholder="e.g., Feeling overwhelmed by the blank page"
                value={obstacle}
                onChange={(e) => setObstacle(e.target.value)}
                style={{
                  width: '100%',
                  fontSize: '16px',
                  color: colors.textPrimary,
                  padding: '12px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  outline: 'none',
                  minHeight: '40px',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ height: '1px', backgroundColor: colors.cardBorder, marginBottom: '20px' }} />

            <div>
              <label style={{ display: 'block', fontSize: '16px', fontWeight: 700, color: colors.coral, marginBottom: '4px', letterSpacing: '0.5px' }}>
                Plan
              </label>
              <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '12px', fontStyle: 'italic' }}>
                What will you do if that happens?
              </p>
              <textarea
                placeholder="e.g., I'll just write one messy sentence to start"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                style={{
                  width: '100%',
                  fontSize: '16px',
                  color: colors.textPrimary,
                  padding: '12px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  outline: 'none',
                  minHeight: '40px',
                  resize: 'vertical',
                }}
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={!wish.trim() || !outcome.trim() || !obstacle.trim() || !plan.trim()}
            style={{
              width: '100%',
              backgroundColor: colors.coral,
              borderRadius: '16px',
              padding: '18px',
              fontSize: '18px',
              fontWeight: 600,
              color: colors.white,
              border: 'none',
              cursor: (!wish.trim() || !outcome.trim() || !obstacle.trim() || !plan.trim()) ? 'not-allowed' : 'pointer',
              opacity: (!wish.trim() || !outcome.trim() || !obstacle.trim() || !plan.trim()) ? 0.5 : 1,
              marginBottom: '12px',
              boxShadow: `0 4px 8px ${colors.coral}40`,
            }}
          >
            Save & Continue
          </button>

          <button
            onClick={handleSkip}
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '16px',
              color: colors.textSecondary,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Skip for Now
          </button>
        </div>
      </div>
    </GradientBackground>
  );
}

