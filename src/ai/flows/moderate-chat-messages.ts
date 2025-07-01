'use server';

/**
 * @fileOverview An AI agent that moderates chat messages, flagging and removing those that violate server rules.
 *
 * - moderateChatMessage - A function that handles the chat message moderation process.
 * - ModerateChatMessageInput - The input type for the moderateChatMessage function.
 * - ModerateChatMessageOutput - The return type for the moderateChatMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ModerateChatMessageInputSchema = z.object({
  message: z.string().describe('The chat message to be moderated.'),
  serverRules: z.string().describe('The server rules that the message should adhere to.'),
});
export type ModerateChatMessageInput = z.infer<typeof ModerateChatMessageInputSchema>;

const ModerateChatMessageOutputSchema = z.object({
  violatesRules: z.boolean().describe('Whether the message violates the server rules.'),
  explanation: z
    .string()
    .describe(
      'An explanation of why the message violates the rules, or why it is deemed acceptable, maintaining a neutral and informative tone.'
    ),
});
export type ModerateChatMessageOutput = z.infer<typeof ModerateChatMessageOutputSchema>;

export async function moderateChatMessage(
  input: ModerateChatMessageInput
): Promise<ModerateChatMessageOutput> {
  return moderateChatMessageFlow(input);
}

const moderateChatMessagePrompt = ai.definePrompt({
  name: 'moderateChatMessagePrompt',
  input: {schema: ModerateChatMessageInputSchema},
  output: {schema: ModerateChatMessageOutputSchema},
  prompt: `You are a Discord server moderation bot. Your task is to determine if a given chat message violates the server rules.

  Here are the server rules:
  {{serverRules}}

  Here is the chat message:
  {{message}}

  Based on the server rules, determine if the message violates the rules.  Provide a detailed explanation for your determination, ensuring a neutral and informative tone.
  Set the 'violatesRules' boolean to true if it violates any rule. The explanation should clearly indicate which rule was violated or why the message is acceptable.

  Ensure the explanation is neutral and informative, suitable for communicating to the user.
  `,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const moderateChatMessageFlow = ai.defineFlow(
  {
    name: 'moderateChatMessageFlow',
    inputSchema: ModerateChatMessageInputSchema,
    outputSchema: ModerateChatMessageOutputSchema,
  },
  async input => {
    const {output} = await moderateChatMessagePrompt(input);
    return output!;
  }
);
