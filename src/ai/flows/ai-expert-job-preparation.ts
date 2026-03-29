'use server';
/**
 * @fileOverview This file implements a Genkit flow that helps experts prepare for a job
 * by providing AI-generated diagnostic recommendations, suggested tools, and estimated material costs.
 *
 * - aiExpertJobPreparation - A function that handles the AI expert job preparation process.
 * - AiExpertJobPreparationInput - The input type for the aiExpertJobPreparation function.
 * - AiExpertJobPreparationOutput - The return type for the aiExpertJobPreparation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiExpertJobPreparationInputSchema = z.object({
  jobDescription: z.string().describe('A detailed description of the customer\'s job request.'),
});
export type AiExpertJobPreparationInput = z.infer<typeof AiExpertJobPreparationInputSchema>;

const AiExpertJobPreparationOutputSchema = z.object({
  diagnosticRecommendations: z.string().describe('Step-by-step diagnostic recommendations based on the job description.'),
  suggestedTools: z.array(z.string()).describe('A list of necessary tools the expert might need for the job.'),
  estimatedMaterialCosts: z.string().describe('An estimate of material costs, including specific items and their approximate prices, or a range.'),
});
export type AiExpertJobPreparationOutput = z.infer<typeof AiExpertJobPreparationOutputSchema>;

export async function aiExpertJobPreparation(
  input: AiExpertJobPreparationInput
): Promise<AiExpertJobPreparationOutput> {
  return aiExpertJobPreparationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'expertJobPreparationPrompt',
  input: {schema: AiExpertJobPreparationInputSchema},
  output: {schema: AiExpertJobPreparationOutputSchema},
  prompt: `You are an AI assistant helping a service expert prepare for a job. The expert needs to know what diagnostics to perform, what tools to bring, and what materials might be needed along with their estimated costs.

Based on the following job description, provide:
1. Detailed diagnostic recommendations.
2. A list of suggested tools.
3. An estimate of material costs, including specific items and their approximate prices or a range.

Job Description: {{{jobDescription}}}`,
});

const aiExpertJobPreparationFlow = ai.defineFlow(
  {
    name: 'aiExpertJobPreparationFlow',
    inputSchema: AiExpertJobPreparationInputSchema,
    outputSchema: AiExpertJobPreparationOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
