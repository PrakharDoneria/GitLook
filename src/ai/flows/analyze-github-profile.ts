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
import { getGithubProfile } from '@/services/github';

const AnalyzeGithubProfileInputSchema = z.object({
  githubProfileUrl: z
    .string()
    .url()
    .describe('The URL of the GitHub profile to analyze.'),
});
export type AnalyzeGithubProfileInput = z.infer<
  typeof AnalyzeGithubProfileInputSchema
>;

const PromptOutputSchema = z.object({
    rating: z
    .number()
    .min(0)
    .max(100)
    .describe('The overall rating of the GitHub profile (0-100).'),
  detailedReport: z
    .string()
    .describe('A detailed report of the profile analysis, formatted as Markdown.'),
  suggestions: z.array(z.string()).describe('Suggestions for improvement.'),
});

export const AnalyzeGithubProfileOutputSchema = PromptOutputSchema.extend({
  username: z.string().describe("The GitHub username."),
  name: z.string().nullable().describe("The user's display name."),
  avatarUrl: z.string().url().describe("The URL of the user's avatar."),
});

export type AnalyzeGithubProfileOutput = z.infer<
  typeof AnalyzeGithubProfileOutputSchema
>;

export async function analyzeGithubProfile(
  input: AnalyzeGithubProfileInput
): Promise<AnalyzeGithubProfileOutput> {
  return analyzeGithubProfileFlow(input);
}

const PromptInputSchema = z.object({
  githubProfileUrl: z.string().url(),
  profileData: z.string().describe("JSON data fetched from the GitHub API for the user's profile."),
});

const prompt = ai.definePrompt({
  name: 'analyzeGithubProfilePrompt',
  input: {schema: PromptInputSchema},
  output: {schema: PromptOutputSchema},
  prompt: `You are a GitHub profile expert. You will analyze the given GitHub profile based on the provided data and URL. Provide a rating (0-100), a detailed report, and suggestions for improvement. Be frank and direct in your feedback. Format the detailed report using Markdown.

GitHub Profile URL: {{{githubProfileUrl}}}

GitHub Profile Data (JSON):
\`\`\`json
{{{profileData}}}
\`\`\`

Analyze the profile considering factors like the bio, name, location, public repositories count, followers, and following count. Use the provided JSON data as the primary source of truth. Your analysis should be comprehensive and provide actionable feedback.

Rating (0-100):
Detailed Report:
Suggestions:`,
});

const analyzeGithubProfileFlow = ai.defineFlow(
  {
    name: 'analyzeGithubProfileFlow',
    inputSchema: AnalyzeGithubProfileInputSchema,
    outputSchema: AnalyzeGithubProfileOutputSchema,
  },
  async (input) => {
    let username: string;
    try {
      const url = new URL(input.githubProfileUrl);
      if (url.hostname !== 'github.com') {
        throw new Error();
      }
      const pathParts = url.pathname.split('/').filter(p => p.length > 0);
      if (pathParts.length < 1) {
        throw new Error();
      }
      username = pathParts[0];
    } catch(e) {
      throw new Error('Invalid GitHub profile URL. Please provide a URL like https://github.com/username.');
    }

    const profileData = await getGithubProfile(username);
    
    const {output} = await prompt({
        githubProfileUrl: input.githubProfileUrl,
        profileData: JSON.stringify(profileData, null, 2),
    });

    if (!output) {
      throw new Error('The analysis returned no output.');
    }

    return {
      ...output,
      username: profileData.login,
      name: profileData.name,
      avatarUrl: profileData.avatar_url,
    };
  }
);
