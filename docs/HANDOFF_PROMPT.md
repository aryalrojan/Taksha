# Hand-off prompt for Claude Code

Paste everything below the line into Claude Code, opened in the unzipped
`taksha` folder.

---

I'm continuing work on **Taksha**, our college-project e-commerce site for
handmade Nepali products. A teammate built two algorithm features with Claude
Code and sent me this folder as a zip. Please read this context, check the
current state of the repo, and then wait for my instructions.

## The project
- **Stack:** Next.js 16 (pages router, `src/pages`), **Sanity** as the CMS
  (project `fbqev5b3`, dataset `production`, studio at `/studio`), Stripe for
  checkout, Tailwind + SCSS. Package manager: **yarn**.
- **Data:** 18 products in 7 categories (Metal & Ritual Artifacts, Allo Fiber
  Collection, Wooden Handicrafts, Felt & Himalayan Wool, Clay, Dhaka Fabrics,
  Bamboo). Each product has a name, slug, description (Portable Text),
  categories, price, `on_sale` and `sale_price`.
- **Goal:** a college project that needs working, explainable algorithms, not
  production-grade speed. Keep everything simple and easy to explain to our
  teacher.

## What was added (2 commits on branch `feature/content-based-recommendations`)

### 1. Content-based recommendations (commit "Add content-based product recommendations")
- Each product page ends with a **"You may also like"** section showing the
  4 most similar products, each with a "% match" score.
- Algorithm: **TF-IDF + cosine similarity**, written from scratch in
  TypeScript with no ML library.
  - Product text = name ×2 + categories ×3 + description ×1 (repeating a field
    gives it more weight).
  - Tokenize (lowercase, remove stop-words, strip a trailing "s"), build
    TF-IDF vectors, and compare them with cosine similarity.
  - Final score = 0.8 × cosine + 0.2 × price similarity, where
    price similarity = `1 − |pA − pB| / max(pA, pB)`.
- Computed in `getStaticProps` of `src/pages/product/[slug].tsx`.
- Files: `src/lib/recommendations/contentBased.ts`,
  `src/lib/sanity/queries/all_products.ts`, `src/pages/product/[slug].tsx`,
  `src/components/ProductList/ProductList.tsx` and `ProductItem.tsx`
  (optional `matchScore` badge).
- Write-up for the report: `docs/recommendations-plan.md`.
- Example: Brass Singing Bowl → Brass Oil Lamp Stand 49%, Brass Bell 48%,
  Copper Water Pot 42%, Woolen Pashmina Shawl 23%.

### 2. Budget Bundle: 0/1 knapsack (commit "Add budget bundle page using 0/1 knapsack")
- New page **`/bundle`** (also linked as "Budget Bundle" in the header). The
  customer enters a budget and gets the set of products with the most total
  worth that fits it, plus an "Add bundle to cart" button.
- Mapping: weight = price the customer pays (sale price if on sale),
  value = original price, capacity = budget. Each product is taken at most
  once.
- Classic DP: `dp[i][b] = max(dp[i-1][b], dp[i-1][b-w_i] + v_i)`, then walk
  back through the table to find the chosen items. O(n × B) time and space.
  The budget is capped at $5,000.
- We picked 0/1 over fractional knapsack (you can't buy part of a product) and
  over unbounded knapsack (repeated items make no sense in a bundle). The value
  measure was kept deliberately simple so it's easy to explain.
- Verified against **brute force over all 2^18 combinations** for budgets $50,
  $150 and $300; the results matched. For $150: pay $148, worth $210, save $62
  (Dhaka Topi, Clay Flower Pot, Woolen Pashmina Shawl, Diyo).
- Files: `src/lib/algorithms/knapsack.ts`, `src/pages/bundle.tsx`,
  `src/components/PageLayout/Header.tsx`.
- Write-up for the report: `docs/bundle-knapsack-plan.md`.

### Also committed
- `.claude/launch.json`: dev-server config (`yarn dev` on port 3000) for
  Claude Code's preview browser.
- `docs/HANDOFF_PROMPT.md`: this file.

## Setup notes
- `node_modules`, `.next` and `.env.local` were **not** included in the zip.
  Run `yarn install`, then create `.env.local` with:
  `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
  `SANITY_PROJECT_TOKEN`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and
  `STRIPE_SECRET_KEY` (I'll supply the values; don't ask me to paste them in
  chat). Product data reads work without the token because the dataset is
  public.
- Run with `yarn dev`, then open http://localhost:3000, a product page, and
  `/bundle`.
- Gotcha: once during development, the Next.js dev server kept old server code
  after edits, which caused a "hydration failed" error. Restarting `yarn dev`
  fixed it; it was not a code bug.
- `npx tsc --noEmit -p .` passes.

## Git / pushing
- The remote is `https://github.com/aryalrojan/Taksha.git` (my account). My
  teammate's GitHub account didn't have push access, so **nothing has been
  pushed yet**. The `.git` folder is included in the zip, so the commits and
  branch are intact.
- When I ask, push the branch with
  `git push -u origin feature/content-based-recommendations`, and/or merge it
  into `main`. Don't push without my OK.

## Talking points for the teacher (already agreed)
- **Recommendations:** content-based filtering because we have no users,
  ratings or purchase history (the cold-start problem), so collaborative
  filtering isn't possible. Limitations: it only finds similar items, and
  quality depends on how good the descriptions are (some are very short).
- **Knapsack:** 0/1 knapsack with dynamic programming finds the best-value
  bundle within a budget, verified against brute force (O(2^n) vs O(n × B)).
- Possible extensions: cart-based "Recommended for you", product tags in
  Sanity, a hybrid recommender once there is user data.
