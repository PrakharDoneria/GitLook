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
import { getGithubProfile, getGithubRepos } from '@/services/github';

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
  aiUsageAnalysis: z.string().describe("A speculative analysis of the user's AI usage in their coding, based on their repositories. Formatted as Markdown."),
});

const AnalyzeGithubProfileOutputSchema = PromptOutputSchema.extend({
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
  reposData: z.string().describe("JSON data for the user's 20 most recently pushed public repositories."),
});

const prompt = ai.definePrompt({
  name: 'analyzeGithubProfilePrompt',
  input: {schema: PromptInputSchema},
  output: {schema: PromptOutputSchema},
  prompt: `You are a GitHub profile expert. You will analyze the given GitHub profile based on the provided data and URL. Provide a rating (0-100), a detailed report, suggestions for improvement, and an AI usage analysis. Be frank and direct in your feedback. Format all reports and analyses using Markdown.

GitHub Profile URL: {{{githubProfileUrl}}}

GitHub Profile Data (JSON):
\`\`\`json
{{{profileData}}}
\`\`\`

GitHub Repositories Data (JSON):
\`\`\`json
{{{reposData}}}
\`\`\`

Analyze the profile considering factors like the bio, name, location, public repositories count, followers, and following count. Use the provided JSON data as the primary source of truth. Your analysis should be comprehensive and provide actionable feedback.

Based on the user's repository list (names, descriptions, languages), provide a brief analysis of their potential usage of AI in their coding workflow. Look for keywords like 'AI', 'ML', 'llm', 'chatbot', 'gemini', 'openai', 'genkit', etc. in repository names and descriptions. Consider repositories using Python or TypeScript. This should be a speculative analysis.

Rating (0-100):
Detailed Report:
Suggestions:
AI Usage Analysis:`,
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

    const [profileData, reposData] = await Promise.all([
      getGithubProfile(username),
      getGithubRepos(username),
    ]);
    
    const {output} = await prompt({
        githubProfileUrl: input.githubProfileUrl,
        profileData: JSON.stringify(profileData, null, 2),
        reposData: JSON.stringify(reposData, null, 2),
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
