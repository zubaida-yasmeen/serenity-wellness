'use server';

/**
 * @fileOverview AI Journal Analysis Flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeJournalInputSchema = z.object({
  content: z.string().describe('The content of the journal entry to analyze.'),
});

const AnalyzeJournalOutputSchema = z.object({
  mood: z.string().describe('The overall detected mood (e.g., Happy, Calm, Anxious, Sad).'),
  sentimentScore: z.number().describe('A sentiment score from 0 (negative) to 1 (positive).'),
  stressLevel: z.enum(['Low', 'Moderate', 'High']).describe('The inferred stress level.'),
  emotions: z.array(z.string()).describe('Key emotions identified in the text.'),
  emotionScores: z.object({
    happy: z.number().min(0).max(100),
    calm: z.number().min(0).max(100),
    excited: z.number().min(0).max(100),
    sad: z.number().min(0).max(100),
    angry: z.number().min(0).max(100),
    fear: z.number().min(0).max(100),
    anxiety: z.number().min(0).max(100),
    burnout: z.number().min(0).max(100),
  }).describe('The distribution scores for 8 specific emotions.'),
  suggestions: z.array(z.string()).describe('Suggested wellness activities based on the analysis.'),
});

export type AnalyzeJournalOutput = z.infer<typeof AnalyzeJournalOutputSchema>;

export async function analyzeJournal(input: z.infer<typeof AnalyzeJournalInputSchema>): Promise<AnalyzeJournalOutput> {
  return analyzeJournalFlow(input);
}

const analyzeJournalFlow = ai.defineFlow(
  {
    name: 'analyzeJournalFlow',
    inputSchema: AnalyzeJournalInputSchema,
    outputSchema: AnalyzeJournalOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are a compassionate wellness analyst. 
      Your task is to analyze journal entries and provide emotional insights. 
      
      CRITICAL: You must extract scores (0-100) for these 8 emotions specifically:
      - Happy
      - Calm
      - Excited
      - Sad
      - Angry
      - Fear
      - Anxiety
      - Burnout
      
      Ensure the scores reflect the tone of the text. If an emotion isn't present, score it low (0-5). 
      Sum of scores doesn't need to be 100, they are individual intensity markers.
      
      Always include 2-3 specific wellness suggestions.`,
      prompt: `Analyze this journal entry: ${input.content}`,
      output: { schema: AnalyzeJournalOutputSchema }
    });
    return output!;
  }
);
