import type { APIResponse } from '@playwright/test';
import type { z } from 'zod';

/**
 * What every client method returns. `body` stays `unknown` because nothing has checked it yet;
 * `parse()` is the only way to a typed body, so a type can never claim more than was validated.
 * Non-2xx statuses are returned, not thrown, so tests can assert on them.
 */
export class ApiResponse<T> {
  private constructor(
    readonly status: number,
    readonly body: unknown,
    private readonly schema: z.ZodType<T>,
  ) {}

  static async from<T>(response: APIResponse, schema: z.ZodType<T>): Promise<ApiResponse<T>> {
    const text = await response.text();
    let body: unknown = text;
    try {
      body = JSON.parse(text);
    } catch {
      // Not JSON (a gateway error page, for example): keep the text, so the status assertion reports it.
    }
    return new ApiResponse(response.status(), body, schema);
  }

  parse(): T {
    return this.schema.parse(this.body);
  }
}
