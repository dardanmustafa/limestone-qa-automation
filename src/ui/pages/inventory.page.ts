import type { Locator, Page } from '@playwright/test';
import type { Product } from '../../domain/pricing';
import { Header } from '../components/header.component';
import { ProductList } from '../components/product-list.component';

export class InventoryPage {
  readonly header: Header;
  readonly container: Locator;
  private readonly products: ProductList;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.products = new ProductList(page);
    this.container = page.getByTestId('inventory-container');
  }

  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  /** Adds the product and returns it with the price shown to the customer at that moment. */
  async addToCart(name: string): Promise<Product> {
    const product = await this.products.read(name);
    await this.products.row(name).getByRole('button', { name: 'Add to cart' }).click();
    return product;
  }
}
