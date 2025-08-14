'use server';

/**
 * @fileOverview Generates insights and summaries from placement data.
 *
 * - generatePlacementInsights - A function that generates insights from placement data.
 * - PlacementDataInsightsInput - The input type for the generatePlacementInsights function.
 * - PlacementDataInsightsOutput - The return type for the generatePlacementInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlacementDataInsightsInputSchema = z.object({
  placementData: z
    .string()
    .describe('Placement data in JSON string format.'),
});
export type PlacementDataInsightsInput = z.infer<typeof PlacementDataInsightsInputSchema>;

const PlacementDataInsightsOutputSchema = z.object({
  insights: z.string().describe('Generated insights and summaries from the placement data.'),
});
export type PlacementDataInsightsOutput = z.infer<typeof PlacementDataInsightsOutputSchema>;

export async function generatePlacementInsights(
  input: PlacementDataInsightsInput
): Promise<PlacementDataInsightsOutput> {
  return placementDataInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'placementDataInsightsPrompt',
  input: {schema: PlacementDataInsightsInputSchema},
  output: {schema: PlacementDataInsightsOutputSchema},
  prompt: `You are an expert data analyst specializing in university placement data.

You will analyze the provided placement data and generate key insights and summaries.

Placement Data: {{{placementData}}}

Provide a concise and informative summary of the key trends and information found in the data.`,
});

const placementDataInsightsFlow = ai.defineFlow(
  {
    name: 'placementDataInsightsFlow',
    inputSchema: PlacementDataInsightsInputSchema,
    outputSchema: PlacementDataInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
