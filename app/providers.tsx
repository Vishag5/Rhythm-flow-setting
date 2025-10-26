'use client';

import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IntentionProvider } from '@/contexts/IntentionContext';
import { MindfulnessProvider } from '@/contexts/MindfulnessContext';
import { TaskProvider } from '@/contexts/TaskContext';
import { AuthProvider } from '@/contexts/AuthContext';
import mixpanel from 'mixpanel-browser';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(() => new QueryClient());

  React.useEffect(() => {
    // Near entry of your product, init Mixpanel
    const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
    if (token) {
      mixpanel.init(token, {
        autocapture: true,
        record_sessions_percent: 100,
      } as any);
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TaskProvider>
          <IntentionProvider>
            <MindfulnessProvider>
              {children}
            </MindfulnessProvider>
          </IntentionProvider>
        </TaskProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

