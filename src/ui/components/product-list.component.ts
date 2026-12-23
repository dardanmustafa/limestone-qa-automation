import type { Locator, Page } from '@playwright/test';
import { parseMoney, type Product } from '../../domain/pricing';

/** The product rows, which share the same markup on the inventory and overview pages. */
export class ProductList {
  readonly rows: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.getByTestId('inventory-item');
  }

  row(name: string): Locator {
    return this.rows.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  async read(name: string): Promise<Product> {
    const price = await this.row(name).getByTestId('inventory-item-price').innerText();
    return { name, price: parseMoney(price) };
  }
}
