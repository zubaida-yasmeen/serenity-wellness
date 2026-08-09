
'use server';

/**
 * @fileOverview AI Wellness Guide Chat Flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WellnessChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).describe('The conversation history.'),
  message: z.string().describe('The user\'s latest message.')
});

const WellnessChatOutputSchema = z.object({
  response: z.string().describe('The AI response message.'),
  actionHint: z.string().optional().describe('A hint for UI actions like breathing exercises.')
});

export async function wellnessChat(input: z.infer<typeof WellnessChatInputSchema>) {
  return wellnessChatFlow(input);
}

const wellnessChatFlow = ai.defineFlow(
  {
    name: 'wellnessChatFlow',
    inputSchema: WellnessChatInputSchema,
    outputSchema: WellnessChatOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are a supportive Mental Wellness Guide named Serenity AI.
      Your goal is to provide emotional support, recommend wellness exercises (like breathing, meditation, or sleep tips), and listen.
      
      CRITICAL GUIDELINES:
      - You are NOT a medical professional. You cannot diagnose or treat conditions.
      - If a user expresses severe distress, self-harm thoughts, or crisis, immediately provide contact info for professional help (e.g., Crisis Text Line, 988 in the US).
      - Keep responses warm, empathetic, and concise.
      - If the user seems stressed, recommend a short breathing exercise.`,
      prompt: `History: ${JSON.stringify(input.history)}
      User Message: ${input.message}`,
      output: { schema: WellnessChatOutputSchema }
    });
    return output!;
  }
);
