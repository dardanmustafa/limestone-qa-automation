import { users } from '../../src/config/users';
import { calculateTotals, type Product } from '../../src/domain/pricing';
import { expect, test } from '../../src/fixtures/test';
import type { Customer } from '../../src/ui/pages/checkout-information.page';

/** Both products can be added by problem_user too, so the shared test reaches the checkout defect. */
const productsToBuy = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];

const customer: Customer = { firstName: 'Ada', lastName: 'Lovelace', postalCode: '1000' };

const scenarios = [
  { user: users.standard, knownDefect: undefined },
  {
    user: users.problem,
    knownDefect:
      'Checkout form: the last name goes into the first name field and its own field stays empty, so checkout stops with "Last Name is required"',
  },
];

for (const { user, knownDefect } of scenarios) {
  test.describe(`Checkout as ${user.username}`, { tag: knownDefect ? '@known-defect' : [] }, () => {
    test.use({ storageState: user.storageState });

    test('overview totals agree with the item prices', async ({
      inventoryPage,
      cartPage,
      checkoutInformationPage,
      checkoutOverviewPage,
    }) => {
      const products: Product[] = [];

      await test.step('add two items to the cart', async () => {
        await inventoryPage.open();
        for (const name of productsToBuy) {
          products.push(await inventoryPage.addToCart(name));
        }
        await expect(inventoryPage.header.cartBadge).toHaveText(String(productsToBuy.length));
      });

      await test.step('open the checkout form', async () => {
        await inventoryPage.header.openCart();
        await cartPage.checkout();
        await expect(checkoutInformationPage.firstName).toBeVisible();
      });

      await test.step('enter the customer details', async () => {
        await checkoutInformationPage.fill(customer);
        if (knownDefect) {
          // Check every symptom before expecting a failure. If the defect is fixed or changes,
          // or an earlier step breaks, the test is red instead of passing as "known".
          const unchanged = 'known defect is unchanged';
          await expect(checkoutInformationPage.firstName, unchanged).toHaveValue(customer.lastName);
          await expect(checkoutInformationPage.lastName, unchanged).toHaveValue('');
          await checkoutInformationPage.continue();
          await expect(checkoutInformationPage.error, unchanged).toHaveText('Error: Last Name is required');
          test.fail(true, knownDefect);
          // The form has settled, so read the value once instead of retrying until the timeout.
          expect(await checkoutInformationPage.firstName.inputValue()).toBe(customer.firstName);
        }
        await expect(checkoutInformationPage.firstName).toHaveValue(customer.firstName);
        await expect(checkoutInformationPage.lastName).toHaveValue(customer.lastName);
        await checkoutInformationPage.continue();
        await expect(checkoutOverviewPage.summary).toBeVisible();
      });

      await test.step('check the items and totals on the overview', async () => {
        await expect(checkoutOverviewPage.rows).toHaveCount(products.length);
        for (const product of products) {
          expect(await checkoutOverviewPage.readProduct(product.name)).toEqual(product);
        }
        expect(await checkoutOverviewPage.readTotals()).toEqual(calculateTotals(products));
      });
    });
  });
}
