import { users } from '../../src/config/users';
import { expect, test as setup } from '../../src/fixtures/test';

for (const user of Object.values(users)) {
  setup(`authenticate ${user.username}`, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.open();
    await loginPage.login(user);
    await expect(inventoryPage.container).toBeVisible();

    await page.context().storageState({ path: user.storageState });
  });
}
