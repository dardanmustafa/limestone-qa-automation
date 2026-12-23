import { z } from 'zod';
import { text } from './text.schema';

export const postSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  title: text,
  body: text,
});

export type Post = z.infer<typeof postSchema>;
export type NewPost = Omit<Post, 'id'>;
