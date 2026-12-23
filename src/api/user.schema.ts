import { z } from 'zod';

const text = z.string().trim().min(1);

/** Unknown extra fields are allowed: an added field does not break a consumer. */
export const userSchema = z.object({
  id: z.number().int().positive(),
  name: text,
  username: text,
  email: z.email(),
  address: z.object({
    street: text,
    suite: text,
    city: text,
    zipcode: text,
    geo: z.object({
      lat: z.string().regex(/^-?\d+(\.\d+)?$/),
      lng: z.string().regex(/^-?\d+(\.\d+)?$/),
    }),
  }),
  phone: text,
  website: text,
  company: z.object({ name: text, catchPhrase: text, bs: text }),
});

export type User = z.infer<typeof userSchema>;
