import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { createGeminiLoadBalancer } from '@/lib/apiKeyLoadBalancer';

// Initialize the load balancer
const loadBalancer = createGeminiLoadBalancer({
  maxRetries: 3,
  retryDelay: 1000,
  errorThreshold: 5,
});

// Add GET endpoint for monitoring API key status
export async function GET() {
  try {
    const status = loadBalancer.getStatus();
    return NextResponse.json({ 
      message: 'API Key Load Balancer Status',
      keys: status,
      totalKeys: status.length,
      activeKeys: status.filter(key => key.isActive).length
    });
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { error: 'Failed to get status' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { goalTitle, triggerType, triggerValue } = await request.json();

    if (!goalTitle) {
      return NextResponse.json(
        { error: 'Goal title is required' },
        { status: 400 }
      );
    }

    const prompt = `You are helping someone with ADHD break down tasks into tiny, actionable 2-minute steps.

Goal: ${goalTitle}
When: ${triggerType === 'time' ? triggerValue : `After ${triggerValue.toLowerCase()}`}

Generate 3 different tiny 2-minute actionable steps that could help start this goal. Each step should be:
- Extremely small and specific (doable in 2 minutes or less)
- Action-oriented (starts with a verb)
- Easy to start (no preparation needed)
- Concrete and measurable

Format your response as a simple numbered list (1., 2., 3.) with each step on a new line. Keep each step to one sentence.`;

    const response = await loadBalancer.executeWithRetry(async (apiKey) => {
      const ai = new GoogleGenAI({ apiKey });
      return await ai.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: prompt,
        config: {
          maxOutputTokens: 300,
          temperature: 0.8,
          topP: 0.9,
        }
      });
    });

    const suggestions = response.text;

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error('AI suggestion error:', error);
    return NextResponse.json(
      { error: 'Failed to generate suggestions' },
      { status: 500 }
    );
  }
}

