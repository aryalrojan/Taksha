import { ProductSchema } from "lib/interfaces";

/**
 * 0/1 Knapsack: "Best bundle within your budget".
 * See docs/bundle-knapsack-plan.md for the explanation.
 *
 *   weight   = what the customer pays (sale price if on sale)
 *   value    = the product's original price (what it is worth)
 *   capacity = the customer's budget
 *
 * Each product can be taken at most once (that is the "0/1" part).
 */

export interface BundleResult {
  products: ProductSchema[];
  totalPaid: number;  // sum of weights
  totalWorth: number; // sum of values
  savings: number;    // totalWorth - totalPaid
}

/** What the customer actually pays for a product. */
export function payPrice(product: ProductSchema): number {
  return product.on_sale && product.sale_price ? product.sale_price : product.price;
}

export function bestBundle(products: ProductSchema[], budget: number): BundleResult {
  const n = products.length;
  const capacity = Math.max(0, Math.floor(budget));

  // The DP table needs whole numbers, so round prices to the nearest dollar.
  const weight = products.map((p) => Math.round(payPrice(p)));
  const value = products.map((p) => p.price);

  // dp[i][b] = best total worth using the first i products with budget b
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let b = 0; b <= capacity; b++) {
      const skip = dp[i - 1][b]; // choice 1: don't take product i
      const take =               // choice 2: take product i (only if it fits)
        weight[i - 1] <= b ? dp[i - 1][b - weight[i - 1]] + value[i - 1] : -1;
      dp[i][b] = Math.max(skip, take);
    }
  }

  // Walk back through the table to find which products were taken.
  const chosen: ProductSchema[] = [];
  let b = capacity;
  for (let i = n; i >= 1; i--) {
    if (dp[i][b] !== dp[i - 1][b]) {
      chosen.push(products[i - 1]);
      b -= weight[i - 1];
    }
  }
  chosen.reverse();

  const totalPaid = chosen.reduce((sum, p) => sum + payPrice(p), 0);
  const totalWorth = chosen.reduce((sum, p) => sum + p.price, 0);
  return { products: chosen, totalPaid, totalWorth, savings: totalWorth - totalPaid };
}
