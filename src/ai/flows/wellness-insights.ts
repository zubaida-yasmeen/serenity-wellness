
'use server';

/**
 * @fileOverview AI Wellness Insights Generation Flow.
 * 
 * This flow analyzes historical user data (mood logs, stress levels, sleep, habits) 
 * to provide a natural language summary of trends and correlations.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WellnessInsightsInputSchema = z.object({
  moodHistory: z.array(z.object({
    mood: z.string(),
    stressLevel: z.number(),
    sleepHours: z.number(),
    timestamp: z.string(),
  })).describe('The historical mood logs for the user.'),
  habitHistory: z.array(z.object({
    waterIntake: z.number().optional(),
    exercise: z.boolean().optional(),
    meditation: z.boolean().optional(),
    reading: z.boolean().optional(),
    screenTime: z.number().optional(),
    timestamp: z.string(),
  })).optional().describe('The historical habit logs for the user.'),
  assessmentSummary: z.string().optional().describe('Summary of the latest assessment risk level.'),
  userName: z.string().optional().describe('The user\'s name for personalized insights.'),
});

const WellnessInsightsOutputSchema = z.object({
  summary: z.string().describe('A natural language summary of wellness trends.'),
  keyStats: z.array(z.object({
    label: z.string(),
    value: z.string(),
    trend: z.enum(['up', 'down', 'stable']),
    description: z.string(),
  })).describe('Key metrics derived from the data (e.g., Stress % change).'),
  correlations: z.array(z.string()).describe('Identified correlations (e.g., "Days with 8+ hours of sleep had 30% higher mood scores").'),
  recommendation: z.string().describe('A prioritized AI recommendation for the user.'),
});

export type WellnessInsightsOutput = z.infer<typeof WellnessInsightsOutputSchema>;

export async function generateWellnessInsights(input: z.infer<typeof WellnessInsightsInputSchema>): Promise<WellnessInsightsOutput> {
  return generateWellnessInsightsFlow(input);
}

const generateWellnessInsightsFlow = ai.defineFlow(
  {
    name: 'generateWellnessInsightsFlow',
    inputSchema: WellnessInsightsInputSchema,
    outputSchema: WellnessInsightsOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are a sophisticated Wellness Data Analyst. 
      Your task is to analyze mood, health trends, and daily habits to provide actionable insights and correlations. 
      
      Look for:
      - Stress fluctuations (e.g., higher on weekdays vs weekends).
      - Correlations between sleep and mood/stress.
      - Correlations between habits (meditation, reading, exercise) and mood scores.
      - Quantitative correlations (e.g., "Days with 8+ hours of sleep had 30% higher mood scores").
      
      Be supportive but analytical.`,
      prompt: `Analyze the following wellness data for ${input.userName || 'the user'}:
      
      Mood History: ${JSON.stringify(input.moodHistory)}
      Habit History: ${JSON.stringify(input.habitHistory || [])}
      Latest Assessment: ${input.assessmentSummary || 'No recent assessment'}`,
      output: { schema: WellnessInsightsOutputSchema }
    });
    return output!;
  }
);
