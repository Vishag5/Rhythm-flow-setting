'use client';

import React, { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react';

export interface MCIIData {
  wish: string;
  outcome: string;
  obstacle: string;
  plan: string;
}

export interface Intention {
  id: string;
  ifCondition: string;
  thenAction: string;
  time: string;
  mcii?: MCIIData;
  isActive: boolean;
  createdAt: number;
  lastTriggered?: number;
  completedToday?: boolean;
}

export interface Reflection {
  id: string;
  date: string;
  startedOnTime: boolean;
  whatHelped: string;
  resistanceBeforeStart: number;
  resistanceAfterStart: number;
  intentionId?: string;
}

const INTENTIONS_KEY = '@momentum_intentions';
const REFLECTIONS_KEY = '@momentum_reflections';

interface IntentionContextValue {
  intentions: Intention[];
  reflections: Reflection[];
  isLoading: boolean;
  addIntention: (intention: Omit<Intention, 'id' | 'createdAt' | 'isActive'>) => void;
  updateIntention: (id: string, updates: Partial<Intention>) => void;
  deleteIntention: (id: string) => void;
  markIntentionCompleted: (id: string) => void;
  addReflection: (reflection: Omit<Reflection, 'id'>) => void;
  getTodayIntentions: () => Intention[];
  getCompletedToday: () => Intention[];
}

const IntentionContext = createContext<IntentionContextValue | undefined>(undefined);

export function IntentionProvider({ children }: { children: React.ReactNode }) {
  const [intentions, setIntentions] = useState<Intention[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const intentionsData = localStorage.getItem(INTENTIONS_KEY);
      const reflectionsData = localStorage.getItem(REFLECTIONS_KEY);

      if (intentionsData) {
        setIntentions(JSON.parse(intentionsData));
      }
      if (reflectionsData) {
        setReflections(JSON.parse(reflectionsData));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveIntentions = (newIntentions: Intention[]) => {
    try {
      localStorage.setItem(INTENTIONS_KEY, JSON.stringify(newIntentions));
      setIntentions(newIntentions);
    } catch (error) {
      console.error('Error saving intentions:', error);
    }
  };

  const saveReflections = (newReflections: Reflection[]) => {
    try {
      localStorage.setItem(REFLECTIONS_KEY, JSON.stringify(newReflections));
      setReflections(newReflections);
    } catch (error) {
      console.error('Error saving reflections:', error);
    }
  };

  const addIntention = useCallback((intention: Omit<Intention, 'id' | 'createdAt' | 'isActive'>) => {
    const newIntention: Intention = {
      ...intention,
      id: Date.now().toString(),
      createdAt: Date.now(),
      isActive: true,
    };
    saveIntentions([...intentions, newIntention]);
  }, [intentions]);

  const updateIntention = useCallback((id: string, updates: Partial<Intention>) => {
    const updated = intentions.map((i) => (i.id === id ? { ...i, ...updates } : i));
    saveIntentions(updated);
  }, [intentions]);

  const deleteIntention = useCallback((id: string) => {
    const filtered = intentions.filter((i) => i.id !== id);
    saveIntentions(filtered);
  }, [intentions]);

  const markIntentionCompleted = useCallback((id: string) => {
    const updated = intentions.map((i) =>
      i.id === id ? { ...i, completedToday: true, lastTriggered: Date.now() } : i
    );
    saveIntentions(updated);
  }, [intentions]);

  const addReflection = useCallback((reflection: Omit<Reflection, 'id'>) => {
    const newReflection: Reflection = {
      ...reflection,
      id: Date.now().toString(),
    };
    saveReflections([...reflections, newReflection]);
  }, [reflections]);

  const getTodayIntentions = useCallback(() => {
    const today = new Date().toDateString();
    return intentions.filter((i) => {
      const lastTriggered = i.lastTriggered ? new Date(i.lastTriggered).toDateString() : null;
      return i.isActive && (!lastTriggered || lastTriggered !== today);
    });
  }, [intentions]);

  const getCompletedToday = useCallback(() => {
    const today = new Date().toDateString();
    return intentions.filter((i) => {
      const lastTriggered = i.lastTriggered ? new Date(i.lastTriggered).toDateString() : null;
      return i.completedToday && lastTriggered === today;
    });
  }, [intentions]);

  const value = useMemo(() => ({
    intentions,
    reflections,
    isLoading,
    addIntention,
    updateIntention,
    deleteIntention,
    markIntentionCompleted,
    addReflection,
    getTodayIntentions,
    getCompletedToday,
  }), [intentions, reflections, isLoading, addIntention, updateIntention, deleteIntention, markIntentionCompleted, addReflection, getTodayIntentions, getCompletedToday]);

  return (
    <IntentionContext.Provider value={value}>
      {children}
    </IntentionContext.Provider>
  );
}

export function useIntentions() {
  const context = useContext(IntentionContext);
  if (context === undefined) {
    throw new Error('useIntentions must be used within an IntentionProvider');
  }
  return context;
}

