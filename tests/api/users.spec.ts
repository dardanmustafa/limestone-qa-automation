import { expect, test } from '../../src/fixtures/test';

// First, middle and last of the ten seeded users.
for (const id of [1, 5, 10]) {
  test(`GET /users/${id} matches the user contract`, async ({ usersClient }) => {
    const response = await usersClient.getById(id);

    expect(response.status).toBe(200);
    // parse() validates the whole body against the schema and throws with every violation.
    const user = response.parse();
    expect(user.id).toBe(id);
  });
}
