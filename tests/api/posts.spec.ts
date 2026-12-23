import type { NewPost } from '../../src/api/post.schema';
import { expect, test } from '../../src/fixtures/test';

const newPost: NewPost = { userId: 1, title: 'Created by a test', body: 'Not expected to persist' };
const SEEDED_POST_ID = 1;

/**
 * JSONPlaceholder is a fake: it answers a POST as if the post was saved, but saves nothing.
 * The test asserts what the service really does. Against a real API the last step would expect
 * 200 and the created post. If this one ever starts to persist, the 404 fails and tells us.
 */
test('POST /posts returns the created post but does not persist it', async ({ postsClient }) => {
  const created = await postsClient.create(newPost);

  await test.step('the create response is correct', async () => {
    expect(created.status).toBe(201);
    expect(created.parse()).toMatchObject(newPost);
  });

  await test.step('control: an existing post can be read, so a 404 means "not saved"', async () => {
    const seeded = await postsClient.getById(SEEDED_POST_ID);
    expect(seeded.status).toBe(200);
    expect(seeded.parse().id).toBe(SEEDED_POST_ID);
  });

  await test.step('the created post cannot be read back', async () => {
    const readBack = await postsClient.getById(created.parse().id);
    expect(readBack.status).toBe(404);
    expect(readBack.body).toEqual({});
  });
});
