'use server';
/**
 * @fileOverview Genkit flow for OpenRouter AI Chat.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiChatInputSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })).describe("History of messages in the conversation."),
});
export type AiChatInput = z.infer<typeof AiChatInputSchema>;

const AiChatOutputSchema = z.object({
  reply: z.string().describe("The AI's response."),
  extractedDetails: z.object({
    serviceType: z.string().optional(),
    description: z.string().optional(),
    date: z.string().optional(),
    time: z.string().optional(),
    location: z.string().optional(),
    urgency: z.string().optional(),
  }).optional().describe("Structured data extracted from the conversation."),
});
export type AiChatOutput = z.infer<typeof AiChatOutputSchema>;

/**
 * Interacts with OpenRouter to provide natural conversation and extract details.
 * Requires OPENROUTER_API_KEY in environment variables.
 */
export async function chatWithAI(input: AiChatInput): Promise<AiChatOutput> {
  return aiChatFlow(input);
}

const aiChatFlow = ai.defineFlow(
  {
    name: 'aiChatFlow',
    inputSchema: AiChatInputSchema,
    outputSchema: AiChatOutputSchema,
  },
  async (input) => {
    const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
    if (!OPENROUTER_API_KEY) {
      throw new Error("OPENROUTER_API_KEY is not configured.");
    }

    const systemPrompt = `You are "QuickServe Assistant", a helpful and professional service booking expert.
Your goal is to collect booking details from the user: service category, a detailed description, date, time, and location.
Be friendly and conversational. 
If the user provides enough info, extract it into a JSON object.

Format your response as a JSON string with two fields:
1. "reply": Your conversational response to the user.
2. "extractedDetails": An object containing any details found (serviceType, description, date, time, location, urgency).

User context:
${JSON.stringify(input.messages)}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "mistralai/mistral-7b-instruct:free",
        "messages": [
          { "role": "system", "content": "Return JSON only." },
          ...input.messages,
          { "role": "system", "content": systemPrompt }
        ],
        "response_format": { "type": "json_object" }
      })
    });

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);

    return {
      reply: content.reply || "I'm processing your request.",
      extractedDetails: content.extractedDetails,
    };
  }
);
