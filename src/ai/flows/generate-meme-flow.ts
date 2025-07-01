'use server';
/**
 * @fileOverview An AI agent that generates memes.
 *
 * - generateMeme - A function that handles the meme generation process.
 * - GenerateMemeInput - The input type for the generateMeme function.
 * - GenerateMemeOutput - The return type for the generateMeme function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMemeInputSchema = z.object({
  text: z.string().describe('The text to be used in the meme.'),
});
export type GenerateMemeInput = z.infer<typeof GenerateMemeInputSchema>;

const GenerateMemeOutputSchema = z.object({
  imageUrl: z
    .string()
    .describe(
      "The generated meme image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type GenerateMemeOutput = z.infer<typeof GenerateMemeOutputSchema>;

export async function generateMeme(input: GenerateMemeInput): Promise<GenerateMemeOutput> {
  return generateMemeFlow(input);
}

const generateMemeFlow = ai.defineFlow(
  {
    name: 'generateMemeFlow',
    inputSchema: GenerateMemeInputSchema,
    outputSchema: GenerateMemeOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate a funny meme image based on the following text: "${input.text}". The image should be in a typical meme format, often with bold, white Impact font at the top and/or bottom. The image should be visually humorous and shareable.`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media.url) {
        throw new Error('Image generation failed.');
    }

    return { imageUrl: media.url };
  }
);
