# Content-Based Recommendations: Plan

## Goal
On every product page, show a "You may also like" section with the 4 products
that are most similar to the one being viewed.

## Why content-based?
The shop has no user accounts, ratings, or purchase history, so collaborative
filtering ("people who bought X also bought Y") has nothing to learn from.
Content-based filtering only needs product data, and we already have that in
Sanity: **name, description, categories, and price**.

## Algorithm (TF-IDF + cosine similarity)

1. **Build a text "profile" for each product.**
   `name` (×2) + `categories` (×3) + `description` (×1).
   Repeating a field is a simple way to give it more weight: category is the
   strongest signal, then name, then description.

2. **Tokenize.** Lowercase, strip punctuation, split on spaces, remove
   stop-words ("the", "and", "for", ...), and strip a trailing "s"
   so "bowls" matches "bowl".

3. **TF-IDF vectors.** For each word in each product:
   - TF (term frequency) = times the word appears / total words in that product
   - IDF (inverse document frequency) = log(N / (1 + products containing the word)) + 1
   - weight = TF × IDF

   Words that appear in every product (like "handmade") get a low weight;
   rare, distinctive words (like "brass" or "allo") get a high weight.

4. **Cosine similarity** between the viewed product's vector A and every other
   product's vector B:

   `cos(A, B) = (A · B) / (|A| × |B|)` → a score from 0 (nothing in common) to 1.

5. **Price similarity** (small bonus):
   `priceSim = 1 − |pA − pB| / max(pA, pB)` (uses sale price when on sale).

6. **Final score** = `0.8 × cosine + 0.2 × priceSim`.
   Sort descending, drop the product itself, return the top 4.

## Where the code goes

| File | What it does |
|------|--------------|
| `src/lib/recommendations/contentBased.ts` | The algorithm (pure TypeScript, no libraries) |
| `src/lib/sanity/queries/all_products.ts` | GROQ query for every product with categories |
| `src/pages/product/[slug].tsx` | Fetch all products in `getStaticProps`, run the algorithm, render the results |
| `src/components/ProductList/ProductItem.tsx` | Optionally shows a "% match" badge |

## Performance note
We compute recommendations at build/revalidate time (`getStaticProps`), so the
work is done on the server, not in the visitor's browser. With ~20 products the
cost is negligible; a real shop with thousands of products would precompute the
vectors once instead of on every page build.

## Possible extensions (if more marks are wanted)
- "Recommended for you" on the home page, built from the cart's contents
  (average the vectors of cart items, then rank).
- Add a `tags` field to the product schema in Sanity for richer profiles.
- Show *why* a product was recommended (the top shared words).
