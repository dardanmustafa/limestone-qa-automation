/** All money is in integer cents, so sums are exact and need no float tolerance. */
export type Cents = number;

export interface Product {
  name: string;
  price: Cents;
}

export interface OrderTotals {
  itemTotal: Cents;
  tax: Cents;
  total: Cents;
}

/** Assumption: the shop never states its rate; 8% is inferred from its behaviour (see README). */
export const TAX_PERCENT = 8;

export function parseMoney(text: string): Cents {
  const match = /\$(\d+)\.(\d{2})$/.exec(text.trim());
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]) * 100 + Number(match[2]);
}

export function calculateTotals(products: Product[]): OrderTotals {
  const itemTotal = products.reduce((sum, product) => sum + product.price, 0);
  const tax = Math.round((itemTotal * TAX_PERCENT) / 100);
  return { itemTotal, tax, total: itemTotal + tax };
}
