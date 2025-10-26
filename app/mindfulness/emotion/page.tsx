'use client';

import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useMindfulness } from '@/contexts/MindfulnessContext';
import { useIntentions } from '@/contexts/IntentionContext';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import React, { useState } from 'react';

type SessionPhase = 'select' | 'practice' | 'action';

const EMOTIONS = [
  { id: 'overwhelmed', label: 'Overwhelmed', color: '#e57373' },
  { id: 'anxious', label: 'Anxious', color: '#ffb74d' },
  { id: 'ashamed', label: 'Ashamed', color: '#ba68c8' },
  { id: 'unmotivated', label: 'Unmotivated', color: '#81c784' },
];

const PRACTICES = {
  overwhelmed: {
    title: '5-4-3-2-1 Grounding',
    steps: [
      'Name 5 things you can see',
      'Name 4 things you can touch',
      'Name 3 things you can hear',
      'Name 2 things you can smell',
      'Name 1 thing you can taste',
    ],
    duration: 45,
  },
  anxious: {
    title: 'RAIN Practice',
    steps: [
      'Recognize: What am I feeling?',
      'Allow: Let it be here without fighting it',
      'Investigate: Where do I feel this in my body?',
      'Nurture: What does this part of me need?',
    ],
    duration: 60,
  },
  ashamed: {
    title: 'RAIN Practice',
    steps: [
      'Recognize: What am I feeling?',
      'Allow: Let it be here without fighting it',
      'Investigate: Where do I feel this in my body?',
      'Nurture: What does this part of me need?',
    ],
    duration: 60,
  },
  unmotivated: {
    title: 'Self-Compassion Breaths',
    steps: [
      'Take a deep breath in',
      'Breathe out and release tension',
      'Third breath: "I can start small"',
    ],
    duration: 30,
  },
};

export default function EmotionAction() {
  const router = useRouter();
  const [phase, setPhase] = useState<SessionPhase>('select');
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [tinyStep, setTinyStep] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const { addEmotionSession } = useMindfulness();
  const { getTodayIntentions } = useIntentions();

  const handleSelectEmotion = (emotionId: string) => {
    setSelectedEmotion(emotionId);
    setPhase('practice');
    setCurrentStep(0);
    
    const nextIntention = getTodayIntentions()[0];
    if (nextIntention) {
      setTinyStep(nextIntention.thenAction);
    }
  };

  const handleNextStep = () => {
    if (!selectedEmotion) return;
    
    const practice = PRACTICES[selectedEmotion as keyof typeof PRACTICES];
    if (currentStep < practice.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setPhase('action');
    }
  };

  const handleStartTask = () => {
    if (selectedEmotion && tinyStep) {
      const sessionId = addEmotionSession(selectedEmotion, tinyStep);
      router.push(`/start-small?emotionSessionId=${sessionId}&task=${encodeURIComponent(tinyStep)}`);
    }
  };

  const renderContent = () => {
    switch (phase) {
      case 'select':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', maxWidth: '400px', width: '100%' }}>
            <Heart size={80} color="#ff8a65" />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              How are you feeling?
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary, lineHeight: '24px', maxWidth: '320px' }}>
              Choose the emotion that best matches how you&apos;re feeling right now
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', width: '100%' }}>
              {EMOTIONS.map((emotion) => (
                <button
                  key={emotion.id}
                  onClick={() => handleSelectEmotion(emotion.id)}
                  style={{
                    padding: '16px 24px',
                    borderRadius: '16px',
                    backgroundColor: colors.cardBackground,
                    border: `2px solid ${emotion.color}`,
                    color: emotion.color,
                    fontSize: '16px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: `0 2px 8px ${colors.shadowColor}`,
                  }}
                >
                  {emotion.label}
                </button>
              ))}
            </div>
          </div>
        );

      case 'practice':
        if (!selectedEmotion) return null;
        const practice = PRACTICES[selectedEmotion as keyof typeof PRACTICES];
        
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', maxWidth: '400px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '16px' }}>
              {practice.title}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', padding: '40px 0' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '30px',
                  backgroundColor: '#ff8a6520',
                  border: '2px solid #ff8a65',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ fontSize: '18px', fontWeight: 700, color: '#ff8a65' }}>
                  {currentStep + 1}/{practice.steps.length}
                </span>
              </div>
              <p style={{ fontSize: '20px', color: colors.textPrimary, lineHeight: '28px', maxWidth: '280px' }}>
                {practice.steps[currentStep]}
              </p>
            </div>
            <button
              onClick={handleNextStep}
              style={{
                backgroundColor: '#ff8a65',
                borderRadius: '16px',
                padding: '18px 48px',
                minWidth: '200px',
                fontSize: '18px',
                fontWeight: 600,
                color: colors.white,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 8px rgba(255, 138, 101, 0.3)',
              }}
            >
              {currentStep < practice.steps.length - 1 ? 'Next' : 'Continue'}
            </button>
          </div>
        );

      case 'action':
        return (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', maxWidth: '400px', width: '100%' }}>
            <Heart size={80} color={colors.success} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary }}>
              Now take a tiny step
            </h1>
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
              }}
            />
            <button
              onClick={handleStartTask}
              disabled={!tinyStep}
              style={{
                width: '100%',
                backgroundColor: '#ff8a65',
                borderRadius: '16px',
                padding: '18px',
                fontSize: '18px',
                fontWeight: 600,
                color: colors.white,
                border: 'none',
                cursor: tinyStep ? 'pointer' : 'not-allowed',
                opacity: tinyStep ? 1 : 0.5,
                boxShadow: '0 4px 8px rgba(255, 138, 101, 0.3)',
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

