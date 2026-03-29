'use server';
/**
 * @fileOverview Genkit flow for HuggingFace Service and Urgency detection.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ServiceDetectionInputSchema = z.object({
  text: z.string().describe("The text to classify."),
});
export type ServiceDetectionInput = z.infer<typeof ServiceDetectionInputSchema>;

const ServiceDetectionOutputSchema = z.object({
  serviceCategory: z.string().describe("Detected service category."),
  urgency: z.enum(['Low', 'Medium', 'High', 'Urgent']).describe("Detected urgency level."),
});
export type ServiceDetectionOutput = z.infer<typeof ServiceDetectionOutputSchema>;

/**
 * Detects service category and urgency using HuggingFace Inference API.
 * Requires HF_API_KEY in environment variables.
 */
export async function detectServiceAndUrgency(input: ServiceDetectionInput): Promise<ServiceDetectionOutput> {
  return detectServiceAndUrgencyFlow(input);
}

const detectServiceAndUrgencyFlow = ai.defineFlow(
  {
    name: 'detectServiceAndUrgencyFlow',
    inputSchema: ServiceDetectionInputSchema,
    outputSchema: ServiceDetectionOutputSchema,
  },
  async (input) => {
    const HF_API_KEY = process.env.HF_API_KEY;
    if (!HF_API_KEY) {
      // Fallback if no API key
      return { serviceCategory: 'Other', urgency: 'Medium' };
    }

    // Using Zero-Shot Classification for flexibility
    const response = await fetch(
      "https://api-inference.huggingface.co/models/facebook/bart-large-mnli",
      {
        headers: { Authorization: `Bearer ${HF_API_KEY}` },
        method: "POST",
        body: JSON.stringify({
          inputs: input.text,
          parameters: {
            candidate_labels: ["plumbing", "electrical", "ac repair", "appliance repair", "carpentry", "cleaning"]
          }
        }),
      }
    );

    const data = await response.json();
    const serviceCategory = data.labels?.[0] || 'Other';

    // Second pass for urgency
    const urgencyResponse = await fetch(
      "https://api-inference.huggingface.co/models/facebook/bart-large-mnli",
      {
        headers: { Authorization: `Bearer ${HF_API_KEY}` },
        method: "POST",
        body: JSON.stringify({
          inputs: input.text,
          parameters: {
            candidate_labels: ["urgent", "low priority", "normal"]
          }
        }),
      }
    );
    const urgencyData = await urgencyResponse.json();
    const urgencyLabel = urgencyData.labels?.[0];

    let urgency: 'Low' | 'Medium' | 'High' | 'Urgent' = 'Medium';
    if (urgencyLabel === 'urgent') urgency = 'Urgent';
    else if (urgencyLabel === 'low priority') urgency = 'Low';

    return { serviceCategory, urgency };
  }
);
