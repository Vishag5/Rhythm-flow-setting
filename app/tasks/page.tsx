'use client';

import { useTasks, EnergyLevel, TriggerType } from '@/contexts/TaskContext';
import colors from '@/constants/colors';
import GradientBackground from '@/components/GradientBackground';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Coffee, Moon, Plus, Sparkles, Sun, Wand2 } from 'lucide-react';
import React, { useState } from 'react';
import Navigation from '@/components/Navigation';

const ANCHORS = [
  'After breakfast',
  'After lunch',
  'Before bed',
  'After work',
  'Morning routine',
  'Evening routine',
];

export default function TasksScreen() {
  const { goals, addGoal, getTodayGoals, getCompletedToday, getNextGoal, dailyEnergy, setDailyEnergy } = useTasks();
  const router = useRouter();

  const [showPlanHelper, setShowPlanHelper] = useState(false);
  const [tempGoals, setTempGoals] = useState<{
    title: string;
    tinyStep: string;
    triggerType: TriggerType;
    triggerValue: string;
    energy?: EnergyLevel;
  }[]>([
    { title: '', tinyStep: '', triggerType: 'time', triggerValue: '' },
    { title: '', tinyStep: '', triggerType: 'time', triggerValue: '' },
    { title: '', tinyStep: '', triggerType: 'time', triggerValue: '' },
  ]);
  const [aiSuggestions, setAiSuggestions] = useState<{ [key: number]: string[] }>({});
  const [loadingAI, setLoadingAI] = useState<{ [key: number]: boolean }>({});
  const [showSuggestions, setShowSuggestions] = useState<{ [key: number]: boolean }>({});

  const todayGoals = getTodayGoals();
  const completedGoals = getCompletedToday();
  const nextGoal = getNextGoal();

  const handleSaveBig3 = () => {
    tempGoals.forEach(goal => {
      if (goal.title.trim() && goal.tinyStep.trim() && goal.triggerValue.trim()) {
        addGoal(goal);
      }
    });
    setShowPlanHelper(false);
    setTempGoals([
      { title: '', tinyStep: '', triggerType: 'time', triggerValue: '' },
      { title: '', tinyStep: '', triggerType: 'time', triggerValue: '' },
      { title: '', tinyStep: '', triggerType: 'time', triggerValue: '' },
    ]);
  };

  const updateTempGoal = (index: number, updates: Partial<typeof tempGoals[0]>) => {
    const updated = [...tempGoals];
    updated[index] = { ...updated[index], ...updates };
    setTempGoals(updated);
  };

  const fetchAISuggestions = async (index: number, overrideGoalTitle?: string, overrideTriggerValue?: string) => {
    const goal = tempGoals[index];
    const goalTitle = overrideGoalTitle ?? goal.title;
    const triggerValue = overrideTriggerValue ?? goal.triggerValue;
    
    if (!goalTitle.trim() || !triggerValue.trim()) {
      return; // Silently return if fields not filled
    }

    // Don't fetch again if already loading or already have suggestions for this goal
    if (loadingAI[index] || aiSuggestions[index]?.length > 0) {
      return;
    }

    setLoadingAI({ ...loadingAI, [index]: true });
    setShowSuggestions({ ...showSuggestions, [index]: false });

    try {
      const response = await fetch('/api/suggest-tiny-step', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          goalTitle: goalTitle,
          triggerType: goal.triggerType,
          triggerValue: triggerValue,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch suggestions');
      }

      const data = await response.json();
      const suggestionsText = data.suggestions;
      
      // Parse the numbered list from AI response
      const parsedSuggestions = suggestionsText
        .split('\n')
        .filter((line: string) => line.match(/^\d+\./))
        .map((line: string) => line.replace(/^\d+\.\s*/, '').trim());

      setAiSuggestions({ ...aiSuggestions, [index]: parsedSuggestions });
      setShowSuggestions({ ...showSuggestions, [index]: true });
    } catch (error) {
      console.error('Error fetching AI suggestions:', error);
      // Silently fail - don't interrupt user flow
    } finally {
      setLoadingAI({ ...loadingAI, [index]: false });
    }
  };

  const handleTinyStepFocus = (index: number) => {
    // Auto-fetch AI suggestions when user focuses on the field
    fetchAISuggestions(index);
  };

  const selectSuggestion = (index: number, suggestion: string) => {
    updateTempGoal(index, { tinyStep: suggestion });
    setShowSuggestions({ ...showSuggestions, [index]: false });
  };

  const getEnergyIcon = (level?: EnergyLevel) => {
    switch (level) {
      case 'low': return <Moon size={16} color={colors.coral} />;
      case 'high': return <Sun size={16} color={colors.coral} />;
      default: return <Coffee size={16} color={colors.coral} />;
    }
  };

  if (showPlanHelper) {
    return (
      <GradientBackground>
        <div style={{ maxHeight: '100vh', overflow: 'auto', paddingBottom: '100px' }}>
          <div style={{ padding: '40px 20px' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <Sparkles size={40} color={colors.coral} style={{ margin: '0 auto 12px' }} />
              <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
                Set Your Rhythm
              </h1>
              <p style={{ fontSize: '16px', color: colors.textSecondary }}>
                Set three main goals with tiny actionable steps
              </p>
            </div>

            <div style={{
              display: 'flex',
              gap: '8px',
              marginBottom: '16px',
              backgroundColor: colors.cardBackground,
              border: `1px solid ${colors.cardBorder}`,
              borderRadius: '16px',
              padding: '12px',
              alignItems: 'center',
            }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: colors.coral, marginRight: '8px' }}>Today's Energy</span>
              {(['low', 'typical', 'high'] as EnergyLevel[]).map((level) => (
                <button
                  key={level}
                  onClick={() => setDailyEnergy(level)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '10px',
                    borderRadius: '12px',
                    border: `1px solid ${colors.cardBorder}`,
                    backgroundColor: dailyEnergy === level ? colors.coral : colors.white,
                    color: dailyEnergy === level ? colors.white : colors.textPrimary,
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {getEnergyIcon(level)}
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>

            {tempGoals.map((goal, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: colors.cardBackground,
                  borderRadius: '20px',
                  padding: '24px',
                  marginBottom: '16px',
                  border: `1px solid ${colors.cardBorder}`,
                  boxShadow: `0 4px 12px ${colors.shadowColor}`,
                }}
              >
                <div style={{ marginBottom: '16px' }}>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: colors.coral }}>
                    Goal {index + 1}
                  </span>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: colors.coral, marginBottom: '8px' }}>
                    Goal Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Work on thesis"
                    value={goal.title}
                    onChange={(e) => updateTempGoal(index, { title: e.target.value })}
                    style={{
                      width: '100%',
                      fontSize: '16px',
                      color: colors.textPrimary,
                      padding: '12px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ height: '1px', backgroundColor: colors.cardBorder, margin: '16px 0' }} />

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: colors.coral, marginBottom: '8px' }}>
                    Trigger Type
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {(['time', 'anchor'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => updateTempGoal(index, { triggerType: type, triggerValue: '' })}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '10px 16px',
                          borderRadius: '12px',
                          border: `1px solid ${colors.coral}`,
                          backgroundColor: goal.triggerType === type ? colors.coral : 'transparent',
                          color: goal.triggerType === type ? colors.white : colors.coral,
                          fontSize: '14px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {type === 'time' ? (
                          <Clock size={16} color={goal.triggerType === 'time' ? colors.white : colors.coral} />
                        ) : (
                          <Sparkles size={16} color={goal.triggerType === 'anchor' ? colors.white : colors.coral} />
                        )}
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {goal.triggerType === 'time' ? (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: colors.coral, marginBottom: '8px' }}>
                      When (Time)
                    </label>
                    <div 
                      onClick={(e) => {
                        const input = e.currentTarget.querySelector('input[type="time"]') as HTMLInputElement;
                        if (input) {
                          input.showPicker?.();
                        }
                      }}
                      style={{
                        width: '100%',
                        border: `1px solid ${colors.cardBorder}`,
                        borderRadius: '8px',
                        backgroundColor: colors.white,
                        cursor: 'pointer',
                        position: 'relative',
                      }}
                    >
                      <input
                        type="time"
                        value={goal.triggerValue}
                        onChange={(e) => {
                          const newTriggerValue = e.target.value;
                          updateTempGoal(index, { triggerValue: newTriggerValue });
                          if (newTriggerValue) {
                            fetchAISuggestions(index, goal.title, newTriggerValue);
                          }
                        }}
                        style={{
                          width: '100%',
                          fontSize: '16px',
                          color: colors.textPrimary,
                          padding: '12px',
                          border: 'none',
                          borderRadius: '8px',
                          backgroundColor: 'transparent',
                          outline: 'none',
                          cursor: 'pointer',
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: colors.coral, marginBottom: '8px' }}>
                      When (Anchor)
                    </label>
                    <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '4px 0' }}>
                      {ANCHORS.map((anchor) => (
                        <button
                          key={anchor}
                          onClick={() => {
                            updateTempGoal(index, { triggerValue: anchor });
                            fetchAISuggestions(index, goal.title, anchor);
                          }}
                          style={{
                            padding: '10px 16px',
                            borderRadius: '12px',
                            border: `1px solid ${colors.cardBorder}`,
                            backgroundColor: goal.triggerValue === anchor ? colors.coral : colors.white,
                            color: goal.triggerValue === anchor ? colors.white : colors.textPrimary,
                            fontSize: '14px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {anchor}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ height: '1px', backgroundColor: colors.cardBorder, margin: '16px 0' }} />

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: colors.coral, marginBottom: '8px' }}>
                    Then (2-min tiny step)
                    {loadingAI[index] && (
                      <span style={{ marginLeft: '8px', fontSize: '12px', fontWeight: 400, color: colors.textSecondary }}>
                        <Wand2 size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                        Getting AI suggestions...
                      </span>
                    )}
                  </label>
                  <textarea
                    placeholder="e.g., Open document and write intro"
                    value={goal.tinyStep}
                    onChange={(e) => updateTempGoal(index, { tinyStep: e.target.value })}
                    onFocus={() => handleTinyStepFocus(index)}
                    style={{
                      width: '100%',
                      fontSize: '16px',
                      color: colors.textPrimary,
                      padding: '12px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      outline: 'none',
                      minHeight: '60px',
                      resize: 'vertical',
                    }}
                  />
                  
                  {showSuggestions[index] && aiSuggestions[index] && aiSuggestions[index].length > 0 && (
                    <div style={{ marginTop: '12px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: colors.textSecondary, marginBottom: '8px' }}>
                        AI Suggestions (tap to use):
                      </div>
                      {aiSuggestions[index].map((suggestion, sugIndex) => (
                        <button
                          key={sugIndex}
                          onClick={() => selectSuggestion(index, suggestion)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '12px',
                            marginBottom: '8px',
                            borderRadius: '12px',
                            border: `1px solid ${colors.cardBorder}`,
                            backgroundColor: colors.white,
                            color: colors.textPrimary,
                            fontSize: '14px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = colors.coral + '10';
                            e.currentTarget.style.borderColor = colors.coral;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = colors.white;
                            e.currentTarget.style.borderColor = colors.cardBorder;
                          }}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ height: '1px', backgroundColor: colors.cardBorder, margin: '16px 0' }} />

                {/* Energy selection moved to a daily selector at the top of the page */}
              </div>
            ))}

            <button
              onClick={handleSaveBig3}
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
                marginBottom: '12px',
                boxShadow: `0 4px 8px ${colors.coral}40`,
              }}
            >
              Save Today&apos;s Big 3
            </button>

            <button
              onClick={() => setShowPlanHelper(false)}
              style={{
                width: '100%',
                padding: '16px',
                fontSize: '16px',
                color: colors.textSecondary,
                border: 'none',
                backgroundColor: 'transparent',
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

  return (
    <GradientBackground>
      <div style={{ maxHeight: '100vh', overflow: 'auto', paddingBottom: '100px' }}>
        <div style={{ padding: '40px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <Sparkles size={40} color={colors.coral} style={{ margin: '0 auto 12px' }} />
            <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
              Today's Rhythm
            </h1>
            <p style={{ fontSize: '16px', color: colors.textSecondary }}>
              Start tiny. It still counts.
            </p>
          </div>

          

          {goals.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: '60px', paddingBottom: '60px' }}>
              <Sparkles size={64} color={colors.textSecondary} style={{ margin: '0 auto 16px' }} />
              <h2 style={{ fontSize: '24px', fontWeight: 600, color: colors.textPrimary, marginBottom: '8px' }}>
                No goals yet
              </h2>
              <p style={{ fontSize: '16px', color: colors.textSecondary, marginBottom: '32px', maxWidth: '280px', margin: '0 auto 32px' }}>
                Choose upto 3 things that matter today.
              </p>
              <button
                onClick={() => setShowPlanHelper(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: colors.coral,
                  borderRadius: '16px',
                  padding: '18px 24px',
                  fontSize: '18px',
                  fontWeight: 600,
                  color: colors.white,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: `0 4px 8px ${colors.coral}40`,
                }}
              >
                <Plus size={24} />
                Set my Rhythm
              </button>
            </div>
          ) : (
            <>
              {nextGoal && (
                <div
                  style={{
                    backgroundColor: colors.cardBackground,
                    borderRadius: '20px',
                    padding: '24px',
                    marginBottom: '24px',
                    border: `2px solid ${colors.coral}`,
                    boxShadow: `0 4px 12px ${colors.coral}33`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 700, color: colors.coral, letterSpacing: '0.5px' }}>
                      Next Tiny Step
                    </span>
                    {getEnergyIcon(dailyEnergy)}
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>
                    {nextGoal.title}
                  </h3>
                  <p style={{ fontSize: '16px', color: colors.textPrimary, marginBottom: '12px' }}>
                    {nextGoal.tinyStep}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px' }}>
                    {nextGoal.triggerType === 'time' ? (
                      <Clock size={16} color={colors.coral} />
                    ) : (
                      <Sparkles size={16} color={colors.coral} />
                    )}
                    <span style={{ fontSize: '14px', color: colors.textSecondary }}>
                      {nextGoal.triggerValue}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      onClick={() => router.push(`/task/timer/${nextGoal.id}`)}
                      style={{
                        width: '100%',
                        backgroundColor: colors.coral,
                        borderRadius: '12px',
                        padding: '16px',
                        fontSize: '16px',
                        fontWeight: 600,
                        color: colors.white,
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: `0 2px 6px ${colors.coral}40`,
                      }}
                    >
                      Start Small (2 min)
                    </button>
                    <button
                      onClick={() => router.push('/mindfulness/pause')}
                      style={{
                        width: '100%',
                        backgroundColor: colors.white,
                        borderRadius: '12px',
                        padding: '16px',
                        fontSize: '16px',
                        fontWeight: 600,
                        color: colors.coral,
                        border: `1px solid ${colors.cardBorder}`,
                        cursor: 'pointer',
                      }}
                    >
                      Pause (15s)
                    </button>
                  </div>
                </div>
              )}

              {todayGoals.length > 1 && (
                <div style={{ marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>
                    Other Pending Steps
                  </h2>
                  {todayGoals.slice(1).map((goal) => (
                    <div
                      key={goal.id}
                      onClick={() => router.push(`/task/timer/${goal.id}`)}
                      style={{
                        backgroundColor: colors.cardBackground,
                        borderRadius: '16px',
                        padding: '20px',
                        marginBottom: '12px',
                        border: `1px solid ${colors.cardBorder}`,
                        cursor: 'pointer',
                        boxShadow: `0 2px 8px ${colors.shadowColor}`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        {getEnergyIcon(dailyEnergy)}
                        <span style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary }}>
                          {goal.title}
                        </span>
                      </div>
                      <p style={{ fontSize: '15px', color: colors.textPrimary, marginBottom: '10px' }}>
                        {goal.tinyStep}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {goal.triggerType === 'time' ? (
                          <Clock size={14} color={colors.textSecondary} />
                        ) : (
                          <Sparkles size={14} color={colors.textSecondary} />
                        )}
                        <span style={{ fontSize: '13px', color: colors.textSecondary }}>
                          {goal.triggerValue}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {completedGoals.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '16px' }}>
                    Completed Today
                  </h2>
                  {completedGoals.map((goal) => (
                    <div
                      key={goal.id}
                      style={{
                        backgroundColor: colors.cardBackground,
                        borderRadius: '12px',
                        padding: '16px',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        border: `1px solid ${colors.cardBorder}`,
                        opacity: 0.7,
                      }}
                    >
                      <CheckCircle2 size={20} color={colors.success} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary, marginBottom: '4px' }}>
                          {goal.title}
                        </div>
                        <div style={{ fontSize: '14px', color: colors.textSecondary }}>
                          {goal.tinyStep}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => setShowPlanHelper(true)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  backgroundColor: colors.coral,
                  borderRadius: '16px',
                  padding: '18px 24px',
                  fontSize: '18px',
                  fontWeight: 600,
                  color: colors.white,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: `0 4px 8px ${colors.coral}40`,
                }}
              >
                <Plus size={24} />
                Plan Big 3
              </button>
            </>
          )}
        </div>
      </div>
      <Navigation />
    </GradientBackground>
  );
}

