'use client';

import React, { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react';

export interface FocusSession {
  id: string;
  date: string;
  noticeCount: number;
  timestamp: number;
}

export interface PauseSession {
  id: string;
  date: string;
  timestamp: number;
}

export interface EmotionSession {
  id: string;
  date: string;
  emotion: string;
  tinyStep: string;
  completed: boolean;
  timestamp: number;
}

export interface MindfulnessStats {
  totalFocusSessions: number;
  totalPauses: number;
  totalEmotionSessions: number;
  todayFocusSessions: number;
  todayPauses: number;
  todayEmotionSessions: number;
}

const FOCUS_SESSIONS_KEY = '@momentum_focus_sessions';
const PAUSE_SESSIONS_KEY = '@momentum_pause_sessions';
const EMOTION_SESSIONS_KEY = '@momentum_emotion_sessions';

interface MindfulnessContextValue {
  focusSessions: FocusSession[];
  pauseSessions: PauseSession[];
  emotionSessions: EmotionSession[];
  isLoading: boolean;
  addFocusSession: (noticeCount: number) => void;
  addPauseSession: () => void;
  addEmotionSession: (emotion: string, tinyStep: string) => string;
  markEmotionSessionCompleted: (id: string) => void;
  getStats: () => MindfulnessStats;
}

const MindfulnessContext = createContext<MindfulnessContextValue | undefined>(undefined);

export function MindfulnessProvider({ children }: { children: React.ReactNode }) {
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [pauseSessions, setPauseSessions] = useState<PauseSession[]>([]);
  const [emotionSessions, setEmotionSessions] = useState<EmotionSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const focusData = localStorage.getItem(FOCUS_SESSIONS_KEY);
      const pauseData = localStorage.getItem(PAUSE_SESSIONS_KEY);
      const emotionData = localStorage.getItem(EMOTION_SESSIONS_KEY);

      if (focusData) {
        setFocusSessions(JSON.parse(focusData));
      }
      if (pauseData) {
        setPauseSessions(JSON.parse(pauseData));
      }
      if (emotionData) {
        setEmotionSessions(JSON.parse(emotionData));
      }
    } catch (error) {
      console.error('Error loading mindfulness data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveFocusSessions = (sessions: FocusSession[]) => {
    try {
      localStorage.setItem(FOCUS_SESSIONS_KEY, JSON.stringify(sessions));
      setFocusSessions(sessions);
    } catch (error) {
      console.error('Error saving focus sessions:', error);
    }
  };

  const savePauseSessions = (sessions: PauseSession[]) => {
    try {
      localStorage.setItem(PAUSE_SESSIONS_KEY, JSON.stringify(sessions));
      setPauseSessions(sessions);
    } catch (error) {
      console.error('Error saving pause sessions:', error);
    }
  };

  const saveEmotionSessions = (sessions: EmotionSession[]) => {
    try {
      localStorage.setItem(EMOTION_SESSIONS_KEY, JSON.stringify(sessions));
      setEmotionSessions(sessions);
    } catch (error) {
      console.error('Error saving emotion sessions:', error);
    }
  };

  const addFocusSession = useCallback((noticeCount: number) => {
    const newSession: FocusSession = {
      id: Date.now().toString(),
      date: new Date().toDateString(),
      noticeCount,
      timestamp: Date.now(),
    };
    saveFocusSessions([...focusSessions, newSession]);
  }, [focusSessions]);

  const addPauseSession = useCallback(() => {
    const newSession: PauseSession = {
      id: Date.now().toString(),
      date: new Date().toDateString(),
      timestamp: Date.now(),
    };
    savePauseSessions([...pauseSessions, newSession]);
  }, [pauseSessions]);

  const addEmotionSession = useCallback((emotion: string, tinyStep: string) => {
    const newSession: EmotionSession = {
      id: Date.now().toString(),
      date: new Date().toDateString(),
      emotion,
      tinyStep,
      completed: false,
      timestamp: Date.now(),
    };
    saveEmotionSessions([...emotionSessions, newSession]);
    return newSession.id;
  }, [emotionSessions]);

  const markEmotionSessionCompleted = useCallback((id: string) => {
    const updated = emotionSessions.map((s) =>
      s.id === id ? { ...s, completed: true } : s
    );
    saveEmotionSessions(updated);
  }, [emotionSessions]);

  const getStats = useCallback((): MindfulnessStats => {
    const today = new Date().toDateString();
    return {
      totalFocusSessions: focusSessions.length,
      totalPauses: pauseSessions.length,
      totalEmotionSessions: emotionSessions.length,
      todayFocusSessions: focusSessions.filter((s) => s.date === today).length,
      todayPauses: pauseSessions.filter((s) => s.date === today).length,
      todayEmotionSessions: emotionSessions.filter((s) => s.date === today).length,
    };
  }, [focusSessions, pauseSessions, emotionSessions]);

  const value = useMemo(() => ({
    focusSessions,
    pauseSessions,
    emotionSessions,
    isLoading,
    addFocusSession,
    addPauseSession,
    addEmotionSession,
    markEmotionSessionCompleted,
    getStats,
  }), [
    focusSessions,
    pauseSessions,
    emotionSessions,
    isLoading,
    addFocusSession,
    addPauseSession,
    addEmotionSession,
    markEmotionSessionCompleted,
    getStats,
  ]);

  return (
    <MindfulnessContext.Provider value={value}>
      {children}
    </MindfulnessContext.Provider>
  );
}

export function useMindfulness() {
  const context = useContext(MindfulnessContext);
  if (context === undefined) {
    throw new Error('useMindfulness must be used within a MindfulnessProvider');
  }
  return context;
}

