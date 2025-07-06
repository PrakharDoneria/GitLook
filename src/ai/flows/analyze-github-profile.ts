'use server';

/**
 * @fileOverview Analyzes a GitHub profile and provides a rating and suggestions for improvement.
 *
 * - analyzeGithubProfile - A function that analyzes a GitHub profile.
 * - AnalyzeGithubProfileInput - The input type for the analyzeGithubProfile function.
 * - AnalyzeGithubProfileOutput - The return type for the analyzeGithubProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeGithubProfileInputSchema = z.object({
  githubProfileUrl: z
    .string()
    .url()
    .describe('The URL of the GitHub profile to analyze.'),
});
export type AnalyzeGithubProfileInput = z.infer<
  typeof AnalyzeGithubProfileInputSchema
>;

const AnalyzeGithubProfileOutputSchema = z.object({
  rating: z
    .number()
    .min(0)
    .max(100)
    .describe('The overall rating of the GitHub profile (0-100).'),
  detailedReport: z
    .string()
    .describe('A detailed report of the profile analysis.'),
  suggestions: z.array(z.string()).describe('Suggestions for improvement.'),
});
export type AnalyzeGithubProfileOutput = z.infer<
  typeof AnalyzeGithubProfileOutputSchema
>;

export async function analyzeGithubProfile(
  input: AnalyzeGithubProfileInput
): Promise<AnalyzeGithubProfileOutput> {
  return analyzeGithubProfileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeGithubProfilePrompt',
  input: {schema: AnalyzeGithubProfileInputSchema},
  output: {schema: AnalyzeGithubProfileOutputSchema},
  prompt: `You are a GitHub profile expert. You will analyze the given GitHub profile URL and provide a rating (0-100), a detailed report, and suggestions for improvement. Be frank and direct in your feedback.

GitHub Profile URL: {{{githubProfileUrl}}}

Rating (0-100):
Detailed Report:
Suggestions:`, // Ensure output matches the schema
});

const analyzeGithubProfileFlow = ai.defineFlow(
  {
    name: 'analyzeGithubProfileFlow',
    inputSchema: AnalyzeGithubProfileInputSchema,
    outputSchema: AnalyzeGithubProfileOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
