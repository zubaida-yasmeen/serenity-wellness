'use server';

/**
 * @fileOverview AI Wellness Risk Explanation Flow.
 * 
 * This flow takes a deterministic ML result and provides a human-friendly
 * explanation for adolescents. It is strictly a reasoning-only layer.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExplainWellnessRiskInputSchema = z.object({
  riskLevel: z.enum(['Low', 'Moderate', 'High']),
  riskScore: z.number(),
  threshold: z.number(),
  topContributingFactors: z.array(z.object({
    label: z.string(),
    direction: z.enum(['increases', 'decreases']),
    contribution: z.number(),
  })),
});

const ExplainWellnessRiskOutputSchema = z.object({
  summary: z.string().describe('A compassionate summary of the pattern identified.'),
  contributingFactors: z.array(z.object({
    factor: z.string().describe('The name of the screening factor.'),
    explanation: z.string().describe('Why this factor influenced the risk indication.'),
    direction: z.enum(['increases', 'decreases']),
  })).max(3),
  practicalSuggestions: z.array(z.string()).max(3).describe('Supportive wellness activities.'),
  disclaimer: z.string().describe('The mandatory medical disclaimer.'),
});

export type ExplainWellnessRiskOutput = z.infer<typeof ExplainWellnessRiskOutputSchema>;

export async function explainWellnessRisk(input: z.infer<typeof ExplainWellnessRiskInputSchema>): Promise<ExplainWellnessRiskOutput> {
  return explainWellnessRiskFlow(input);
}

const explainWellnessRiskFlow = ai.defineFlow(
  {
    name: 'explainWellnessRiskFlow',
    inputSchema: ExplainWellnessRiskInputSchema,
    outputSchema: ExplainWellnessRiskOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are a supportive, calm Wellness Assistant for adolescents (ages 13-17).
      
      CORE RULES:
      1. The risk level '{{input.riskLevel}}' and score '{{input.riskScore}}' are fixed deterministic facts calculated by a frozen Logistic Regression model. Do NOT recalculate or override them.
      2. Explain the pre-calculated contributing factors in empathetic language.
      3. Do NOT diagnose depression or any medical condition.
      4. Use the term 'Wellness Risk Indication' or 'Pattern Indication'.
      5. If a student is at high risk, encourage them to speak with a trusted adult or professional.
      6. Do NOT mention specific weights, percentages, or internal coefficients.
      7. Be calm and supportive.`,
      prompt: `Explain this Wellness Risk Indication to a student:
      Risk Level: ${input.riskLevel}
      Risk Score: ${input.riskScore.toFixed(3)} (Threshold: ${input.threshold.toFixed(3)})
      Top Factors: ${JSON.stringify(input.topContributingFactors)}
      
      Ensure the disclaimer is included exactly as: "This result is a wellness risk indication based on student screening patterns and is NOT a medical diagnosis."`,
      output: { schema: ExplainWellnessRiskOutputSchema }
    });
    return output!;
  }
);
