'use server';
/**
 * @fileOverview Genkit flow for processing job descriptions using OpenRouter.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiBookingAnalysisInputSchema = z.object({
  jobDescription: z.string().describe("The user's description of their problem."),
});
export type AiBookingAnalysisInput = z.infer<typeof AiBookingAnalysisInputSchema>;

const AiBookingAnalysisOutputSchema = z.object({
  predictedCategory: z.string().describe("The predicted service category (e.g., Plumbing)."),
  urgencyLevel: z.enum(['urgent', 'normal']).describe("Detected urgency level."),
  professionalSummary: z.string().describe("A concise 1-sentence professional summary for the expert."),
});
export type AiBookingAnalysisOutput = z.infer<typeof AiBookingAnalysisOutputSchema>;

export async function analyzeBookingRequest(input: AiBookingAnalysisInput): Promise<AiBookingAnalysisOutput> {
  return aiBookingAnalysisFlow(input);
}

const aiBookingAnalysisFlow = ai.defineFlow(
  {
    name: 'aiBookingAnalysisFlow',
    inputSchema: AiBookingAnalysisInputSchema,
    outputSchema: AiBookingAnalysisOutputSchema,
  },
  async (input) => {
    const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
    if (!OPENROUTER_API_KEY) {
      return {
        predictedCategory: 'Other',
        urgencyLevel: 'normal',
        professionalSummary: input.jobDescription.substring(0, 100),
      };
    }

    const systemPrompt = `You are an AI dispatcher for QuickServe.
Analyze the user's job description and provide a structured JSON response.
Return JSON only.
Fields:
1. predictedCategory: Choose from [Plumbing, Electrical, AC Repair, Appliance Repair, Carpentry, Cleaning, Other]
2. urgencyLevel: 'urgent' if it seems like an emergency, otherwise 'normal'
3. professionalSummary: A clear, expert-focused 1-sentence summary of the core issue.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "mistralai/mistral-7b-instruct:free",
        "messages": [
          { "role": "system", "content": systemPrompt },
          { "role": "user", "content": input.jobDescription }
        ],
        "response_format": { "type": "json_object" }
      })
    });

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);

    return {
      predictedCategory: content.predictedCategory || 'Other',
      urgencyLevel: content.urgencyLevel || 'normal',
      professionalSummary: content.professionalSummary || "Problem reported by customer.",
    };
  }
);
