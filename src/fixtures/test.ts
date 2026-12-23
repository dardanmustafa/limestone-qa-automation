import { expect, test as base } from '@playwright/test';
import { PostsClient } from '../api/posts.client';
import { UsersClient } from '../api/users.client';
import { CartPage } from '../ui/pages/cart.page';
import { CheckoutInformationPage } from '../ui/pages/checkout-information.page';
import { CheckoutOverviewPage } from '../ui/pages/checkout-overview.page';
import { InventoryPage } from '../ui/pages/inventory.page';
import { LoginPage } from '../ui/pages/login.page';

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInformationPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  usersClient: UsersClient;
  postsClient: PostsClient;
}

/** Fixtures are lazy: an API test never opens a browser. */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInformationPage: async ({ page }, use) => use(new CheckoutInformationPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  usersClient: async ({ request }, use) => use(new UsersClient(request)),
  postsClient: async ({ request }, use) => use(new PostsClient(request)),
});

export { expect };
