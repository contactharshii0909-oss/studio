'use server';
/**
 * @fileOverview This file implements a Genkit flow for AI-assisted job description processing.
 *
 * - aiJobDescriptionProcessing - A function that processes a customer's job description.
 * - AiJobDescriptionProcessingInput - The input type for the aiJobDescriptionProcessing function.
 * - AiJobDescriptionProcessingOutput - The return type for the aiJobDescriptionProcessing function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiJobDescriptionProcessingInputSchema = z.object({
  jobDescription: z.string().describe("The customer's description of the job, either typed or transcribed from voice."),
});
export type AiJobDescriptionProcessingInput = z.infer<typeof AiJobDescriptionProcessingInputSchema>;

const AiJobDescriptionProcessingOutputSchema = z.object({
  structuredSummary: z.string().describe("A concise and structured summary of the job description, suitable for an expert."),
  serviceCategory: z.enum(['Plumbing', 'Electrical', 'AC Repair', 'Appliance Repair', 'Carpentry', 'Cleaning', 'Other']).describe("The detected service category for the job."),
  jobComplexity: z.enum(['Low', 'Medium', 'High', 'Urgent']).describe("An estimated complexity level for the job. 'Urgent' should be used for high-priority or time-sensitive tasks."),
  estimatedTools: z.array(z.string()).describe("A list of estimated tools required for the job based on the description."),
  estimatedMaterials: z.array(z.string()).describe("A list of estimated materials required for the job based on the description."),
});
export type AiJobDescriptionProcessingOutput = z.infer<typeof AiJobDescriptionProcessingOutputSchema>;

export async function aiJobDescriptionProcessing(input: AiJobDescriptionProcessingInput): Promise<AiJobDescriptionProcessingOutput> {
  return aiJobDescriptionProcessingFlow(input);
}

const aiJobDescriptionProcessingPrompt = ai.definePrompt({
  name: 'aiJobDescriptionProcessingPrompt',
  input: { schema: AiJobDescriptionProcessingInputSchema },
  output: { schema: AiJobDescriptionProcessingOutputSchema },
  prompt: `You are an AI assistant for "QuickServe", a premium expert booking platform. Your goal is to process a customer's job description into a clear, structured summary, identify the service category, estimate job complexity, and suggest necessary tools and materials.

Here is the customer's job description:
{{{jobDescription}}}

Based on the description, perform the following:
1. Create a detailed, structured summary of the job, highlighting the problem, location details, and any specific requests.
2. Determine the most appropriate service category from the following options: 'Plumbing', 'Electrical', 'AC Repair', 'Appliance Repair', 'Carpentry', 'Cleaning', 'Other'.
3. Estimate the job complexity. Use 'Low' for simple, quick fixes; 'Medium' for standard tasks; 'High' for complex or time-consuming jobs; and 'Urgent' for high-priority or time-sensitive tasks that require immediate attention.
4. Suggest a list of common tools that might be required for this job.
5. Suggest a list of common materials that might be required for this job.

Provide the output in JSON format, strictly adhering to the following structure:
{{json_schema_prompt output}}`,
});

const aiJobDescriptionProcessingFlow = ai.defineFlow(
  {
    name: 'aiJobDescriptionProcessingFlow',
    inputSchema: AiJobDescriptionProcessingInputSchema,
    outputSchema: AiJobDescriptionProcessingOutputSchema,
  },
  async (input) => {
    const { output } = await aiJobDescriptionProcessingPrompt(input);
    return output!;
  }
);
