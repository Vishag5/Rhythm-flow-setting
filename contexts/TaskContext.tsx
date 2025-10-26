'use client';

import React, { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react';

export type TriggerType = 'time' | 'anchor';
export type EnergyLevel = 'low' | 'typical' | 'high';

export interface Goal {
  id: string;
  title: string;
  tinyStep: string;
  triggerType: TriggerType;
  triggerValue: string;
  energy?: EnergyLevel;
  isActive: boolean;
  createdAt: number;
  completedToday?: boolean;
  lastCompleted?: number;
}

export interface Session {
  id: string;
  goalId: string;
  startTime: number;
  endTime?: number;
  duration: number;
  extended: boolean;
}

const GOALS_KEY = '@rhythm_goals';
const SESSIONS_KEY = '@rhythm_sessions';
const DAILY_ENERGY_KEY = '@rhythm_daily_energy';

interface TaskContextValue {
  goals: Goal[];
  sessions: Session[];
  isLoading: boolean;
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'isActive'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  markGoalCompleted: (id: string) => void;
  startSession: (goalId: string) => Session;
  completeSession: (sessionId: string, extended?: boolean) => void;
  getTodayGoals: () => Goal[];
  getCompletedToday: () => Goal[];
  getNextGoal: () => Goal | null;
  getTodaySessions: () => Session[];
  dailyEnergy?: EnergyLevel;
  setDailyEnergy: (level: EnergyLevel) => void;
  isTimerRunning: boolean;
  setIsTimerRunning: (isRunning: boolean) => void;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dailyEnergy, setDailyEnergyState] = useState<EnergyLevel | undefined>(undefined);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const goalsData = localStorage.getItem(GOALS_KEY);
      const sessionsData = localStorage.getItem(SESSIONS_KEY);
      const energyData = localStorage.getItem(DAILY_ENERGY_KEY);

      if (goalsData) {
        setGoals(JSON.parse(goalsData));
      }
      if (sessionsData) {
        setSessions(JSON.parse(sessionsData));
      }
      if (energyData) {
        try {
          const parsed = JSON.parse(energyData) as { date: string; level: EnergyLevel };
          const today = new Date().toISOString().slice(0, 10);
          if (parsed.date === today) {
            setDailyEnergyState(parsed.level);
          } else {
            localStorage.removeItem(DAILY_ENERGY_KEY);
          }
        } catch (e) {
          // ignore malformed data
        }
      }
    } catch (error) {
      console.error('Error loading task data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveGoals = (newGoals: Goal[]) => {
    try {
      localStorage.setItem(GOALS_KEY, JSON.stringify(newGoals));
      setGoals(newGoals);
    } catch (error) {
      console.error('Error saving goals:', error);
    }
  };

  const saveSessions = (newSessions: Session[]) => {
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(newSessions));
      setSessions(newSessions);
    } catch (error) {
      console.error('Error saving sessions:', error);
    }
  };

  const setDailyEnergy = useCallback((level: EnergyLevel) => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      localStorage.setItem(DAILY_ENERGY_KEY, JSON.stringify({ date: today, level }));
      setDailyEnergyState(level);
    } catch (error) {
      console.error('Error saving daily energy:', error);
    }
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'createdAt' | 'isActive'>) => {
    const newGoal: Goal = {
      ...goal,
      id: Date.now().toString(),
      createdAt: Date.now(),
      isActive: true,
    };
    saveGoals([...goals, newGoal]);
  }, [goals]);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    const updated = goals.map((g) => (g.id === id ? { ...g, ...updates } : g));
    saveGoals(updated);
  }, [goals]);

  const deleteGoal = useCallback((id: string) => {
    const filtered = goals.filter((g) => g.id !== id);
    saveGoals(filtered);
  }, [goals]);

  const markGoalCompleted = useCallback((id: string) => {
    const updated = goals.map((g) =>
      g.id === id ? { ...g, completedToday: true, lastCompleted: Date.now() } : g
    );
    saveGoals(updated);
  }, [goals]);

  const startSession = useCallback((goalId: string) => {
    const newSession: Session = {
      id: Date.now().toString(),
      goalId,
      startTime: Date.now(),
      duration: 120,
      extended: false,
    };
    saveSessions([...sessions, newSession]);
    return newSession;
  }, [sessions]);

  const completeSession = useCallback((sessionId: string, extended: boolean = false) => {
    const updated = sessions.map((s) =>
      s.id === sessionId
        ? { ...s, endTime: Date.now(), extended }
        : s
    );
    saveSessions(updated);

    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      markGoalCompleted(session.goalId);
    }
  }, [sessions, markGoalCompleted]);

  const getTodayGoals = useCallback(() => {
    const today = new Date().toDateString();
    return goals.filter((g) => {
      const lastCompleted = g.lastCompleted ? new Date(g.lastCompleted).toDateString() : null;
      return g.isActive && (!lastCompleted || lastCompleted !== today);
    });
  }, [goals]);

  const getCompletedToday = useCallback(() => {
    const today = new Date().toDateString();
    return goals.filter((g) => {
      const lastCompleted = g.lastCompleted ? new Date(g.lastCompleted).toDateString() : null;
      return g.completedToday && lastCompleted === today;
    });
  }, [goals]);

  const getNextGoal = useCallback(() => {
    const todayGoals = getTodayGoals();
    return todayGoals[0] || null;
  }, [getTodayGoals]);

  const getTodaySessions = useCallback(() => {
    const today = new Date().toDateString();
    return sessions.filter((s) => {
      const sessionDate = new Date(s.startTime).toDateString();
      return sessionDate === today;
    });
  }, [sessions]);

  const value = useMemo(() => ({
    goals,
    sessions,
    isLoading,
    addGoal,
    updateGoal,
    deleteGoal,
    markGoalCompleted,
    startSession,
    completeSession,
    getTodayGoals,
    getCompletedToday,
    getNextGoal,
    getTodaySessions,
    dailyEnergy,
    setDailyEnergy,
    isTimerRunning,
    setIsTimerRunning,
  }), [
    goals,
    sessions,
    isLoading,
    addGoal,
    updateGoal,
    deleteGoal,
    markGoalCompleted,
    startSession,
    completeSession,
    getTodayGoals,
    getCompletedToday,
    getNextGoal,
    getTodaySessions,
    dailyEnergy,
    setDailyEnergy,
    isTimerRunning,
  ]);

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}

