import type { APIRequestContext } from '@playwright/test';
import { ApiResponse } from './api-response';
import { userSchema, type User } from './user.schema';

export class UsersClient {
  constructor(private readonly request: APIRequestContext) {}

  async getById(id: number): Promise<ApiResponse<User>> {
    return ApiResponse.from(await this.request.get(`/users/${id}`), userSchema);
  }
}
