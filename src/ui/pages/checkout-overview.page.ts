import type { Locator, Page } from '@playwright/test';
import { parseMoney, type OrderTotals, type Product } from '../../domain/pricing';
import { ProductList } from '../components/product-list.component';

export class CheckoutOverviewPage {
  readonly summary: Locator;
  readonly rows: Locator;
  private readonly products: ProductList;

  constructor(private readonly page: Page) {
    this.summary = page.getByTestId('checkout-summary-container');
    this.products = new ProductList(page);
    this.rows = this.products.rows;
  }

  async readProduct(name: string): Promise<Product> {
    return this.products.read(name);
  }

  async readTotals(): Promise<OrderTotals> {
    return {
      itemTotal: await this.readAmount('subtotal-label'),
      tax: await this.readAmount('tax-label'),
      total: await this.readAmount('total-label'),
    };
  }

  private async readAmount(testId: string): Promise<number> {
    return parseMoney(await this.page.getByTestId(testId).innerText());
  }
}
