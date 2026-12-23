// CONTENT RULES: what each case study file must contain.
// Astro checks every file in src/content/work/ against this list. If something
// is missing or misspelled, it stops and tells you which file to fix.

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// A button: the words on it, and where it goes
const button = z.strictObject({
  label: z.string(), // string = text
  link: z.url(),
});

const work = defineCollection({
  // Use every Markdown (.md) file in this folder
  loader: glob({ pattern: '*.md', base: './src/content/work' }),

  schema: ({ image }) => {
    // The three things a gallery row can hold. "description" is for screen readers.
    const photo = z.strictObject({
      image: image(), // also checks that the photo exists
      description: z.string(),
    });
    const video = z.strictObject({
      video: z.string(),  // file name, in public/videos/<project>/
      poster: z.string(), // the still image shown while the video loads
      width: z.number(),  // the video's real size in pixels
      height: z.number(),
      description: z.string(),
    });
    const vimeo = z.strictObject({
      vimeo: z.string(), // the number in the Vimeo link
      description: z.string(),
    });

    return z.strictObject({
      title: z.string(),
      year: z.number(),
      roles: z.array(z.string()), // array = a list
      designTeam: z.string(),
      button: button.optional(), // optional: leave it out for no button
      gallery: z.array(
        z.union([
          // Either a row of 1 to 3 photos or videos...
          z.strictObject({
            row: z.array(z.union([photo, video, vimeo])).min(1).max(3),
            swipe: z.boolean().default(false), // swipes sideways on phones
            // Optional: one shape for every item in the row, as width / height,
            // e.g. "3 / 4". Items are cropped to fit, like Figma's Fill.
            // Leave it out and each item keeps its own shape.
            ratio: z.string().optional(),
          }),
          // ...or a block of text, with an optional button.
          // A blank line in the text starts a new paragraph.
          z.strictObject({ text: z.string(), button: button.optional() }),
        ])
      ),
    });
  },
});

export const collections = { work };
