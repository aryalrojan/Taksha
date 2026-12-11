# Budget Bundle: 0/1 Knapsack

## Goal
On the **Budget Bundle** page (`/bundle`) the customer enters a budget, and the
site picks the set of products that gives the **most worth for their money**.

## Why 0/1 knapsack?
- **0/1** means each product is either taken once or not at all. That matches a
  shop: you can't buy half a product (fractional knapsack), and a bundle of five
  identical items makes little sense (unbounded knapsack).
- It's a classic **dynamic programming** problem.

## Mapping the shop to knapsack

| Knapsack term | In our shop |
|---------------|-------------|
| Item | A product |
| Weight | What the customer pays (sale price if on sale) |
| Value | The product's original price (what it is worth) |
| Capacity | The customer's budget |

On-sale products give more worth per dollar, so the algorithm naturally prefers
them. In short, it finds the best deal.

## Algorithm

`dp[i][b]` = the best total worth we can get using only the first `i` products
with a budget of `b`.

For each product `i` and each budget `b`, there are two choices:

- **Skip it:** `dp[i-1][b]`
- **Take it** (only if its price `w` fits in `b`): `dp[i-1][b - w] + value`

```
dp[i][b] = max( dp[i-1][b],  dp[i-1][b - w_i] + v_i )   if w_i <= b
dp[i][b] = dp[i-1][b]                                    otherwise
dp[0][b] = 0
```

The answer is `dp[n][budget]`. To find **which** products were chosen, walk
backwards from `dp[n][budget]`: if `dp[i][b] != dp[i-1][b]`, product `i` was
taken, so subtract its price from `b` and continue.

## Complexity
- Time: **O(n × B)**, where n = number of products and B = budget.
- Space: **O(n × B)** for the table.

With 18 products and a $150 budget that's only about 2,700 cells. The budget is
capped at $5,000 to keep the table small.

## Real results from the shop
| Budget | Bundle chosen | You pay | Worth | Saved |
|--------|---------------|---------|-------|-------|
| $50 | Dhaka Topi, Clay Flower Pot, Allo Table Runner | $47 | $60 | $13 |
| $150 | Dhaka Topi, Clay Flower Pot, Woolen Pashmina Shawl, Diyo | $148 | $210 | $62 |

The algorithm picks on-sale items because they give more worth per dollar.

## How we know it is correct
We checked the results against **brute force**: trying every one of the
2^18 = 262,144 possible combinations of the 18 products. Brute force found the
same best worth for every budget we tested ($50, $150, $300). The difference is
that brute force takes O(2^n) time, while the DP takes O(n × B).

## Where the code is

| File | What it does |
|------|--------------|
| `src/lib/algorithms/knapsack.ts` | The 0/1 knapsack algorithm |
| `src/pages/bundle.tsx` | The page: budget input, result, "Add bundle to cart" |
| `src/components/PageLayout/Header.tsx` | "Budget Bundle" link in the top menu |
