import type { APIRequestContext } from '@playwright/test';
import { ApiResponse } from './api-response';
import { postSchema, type NewPost, type Post } from './post.schema';

export class PostsClient {
  constructor(private readonly request: APIRequestContext) {}

  async create(post: NewPost): Promise<ApiResponse<Post>> {
    return ApiResponse.from(await this.request.post('/posts', { data: post }), postSchema);
  }

  async getById(id: number): Promise<ApiResponse<Post>> {
    return ApiResponse.from(await this.request.get(`/posts/${id}`), postSchema);
  }
}
