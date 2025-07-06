'use server';
/**
 * @fileOverview Generates a multiple-choice quiz based on a user's GitHub profile.
 *
 * - generateMCQ - A function that creates a quiz.
 * - GenerateMCQInput - The input type for the generateMCQ function.
 * - GenerateMCQOutput - The return type for the generateMCQ function.
 */

import { ai } from '@/ai/genkit';
import { getGithubProfile, getGithubRepos } from '@/services/github';
import { z } from 'genkit';

const GenerateMCQInputSchema = z.object({
  username: z.string().describe("The GitHub username for whom to generate the quiz."),
});
export type GenerateMCQInput = z.infer<typeof GenerateMCQInputSchema>;

const MCQSchema = z.object({
  question: z.string().describe('The multiple-choice question.'),
  options: z
    .array(z.string())
    .length(4)
    .describe('An array of 4 possible answers.'),
  correctAnswer: z
    .string()
    .describe('The correct answer from the options array.'),
});

const GenerateMCQOutputSchema = z.object({
  questions: z
    .array(MCQSchema)
    .length(20)
    .describe('An array of 20 multiple-choice questions.'),
});
export type GenerateMCQOutput = z.infer<typeof GenerateMCQOutputSchema>;

export async function generateMCQ(
  input: GenerateMCQInput
): Promise<GenerateMCQOutput> {
  return generateMCQFlow(input);
}

const PromptInputSchema = z.object({
  username: z.string(),
  reposData: z.string().describe(
    "JSON data for the user's 20 most recently pushed public repositories."
  ),
});

const prompt = ai.definePrompt({
  name: 'generateMCQPrompt',
  input: { schema: PromptInputSchema },
  output: { schema: GenerateMCQOutputSchema },
  prompt: `You are an expert technical interviewer and quiz creator. Your task is to generate a 20-question multiple-choice quiz for the GitHub user '{{{username}}}'.

Use the provided JSON data of their recent repositories to tailor the questions. The questions should cover technical concepts, programming languages, and frameworks evident in their projects. Make the questions challenging but fair.

For each question, provide exactly 4 options. One of these options must be the correct answer. The 'correctAnswer' field in the output must exactly match one of the strings in the 'options' array.

Here is the data for the user's repositories:
\`\`\`json
{{{reposData}}}
\`\`\`

Generate 20 questions now.`,
});

const generateMCQFlow = ai.defineFlow(
  {
    name: 'generateMCQFlow',
    inputSchema: GenerateMCQInputSchema,
    outputSchema: GenerateMCQOutputSchema,
  },
  async ({ username }) => {
    const reposData = await getGithubRepos(username);

    if (reposData.length === 0) {
        throw new Error("This user has no public repositories, so a quiz cannot be generated.");
    }

    const { output } = await prompt({
      username,
      reposData: JSON.stringify(reposData, null, 2),
    });

    if (!output) {
      throw new Error('The AI failed to generate the quiz.');
    }

    return output;
  }
);
