import { config } from 'dotenv';
import { z } from 'zod';

config({ quiet: true });

const envSchema = z.object({
  UI_BASE_URL: z.url(),
  API_BASE_URL: z.url(),
  STANDARD_USERNAME: z.string().min(1),
  PROBLEM_USERNAME: z.string().min(1),
  SAUCE_PASSWORD: z.string().min(1),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  throw new Error(
    `Invalid configuration. Copy .env.example to .env or set the variables.\n${z.prettifyError(result.error)}`,
  );
}

export const env = result.data;
