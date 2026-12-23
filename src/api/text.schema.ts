import { z } from 'zod';

/** Rejects empty and blank strings. Not `.trim()`: that would change the value the tests compare. */
export const text = z.string().regex(/\S/, 'must not be blank');
