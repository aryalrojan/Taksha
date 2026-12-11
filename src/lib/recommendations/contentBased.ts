import { toPlainText } from "@portabletext/react";
import { ProductSchema } from "lib/interfaces";

/**
 * Content-based recommendations using TF-IDF + cosine similarity.
 * See docs/recommendations-plan.md for the explanation.
 */

// How much each field counts (repeating a field = giving it more weight)
const NAME_WEIGHT = 2;
const CATEGORY_WEIGHT = 3;
const DESCRIPTION_WEIGHT = 1;

// How the final score is mixed
const TEXT_SCORE_WEIGHT = 0.8;
const PRICE_SCORE_WEIGHT = 0.2;

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "in",
  "is", "it", "its", "of", "on", "or", "that", "the", "this", "to", "was",
  "with", "which", "made", "use", "used", "nice"
]);

export interface Recommendation {
  product: ProductSchema;
  score: number; // 0..1
}

type Vector = Map<string, number>;

/** Step 1 + 2: turn a product into a list of cleaned words. */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
    .map((word) => (word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word));
}

function productToTokens(product: ProductSchema): string[] {
  const name = product.name ?? "";
  const categories = (product.categories ?? []).map((c) => c.title).join(" ");
  const description = product.description ? toPlainText(product.description) : "";

  const words: string[] = [];
  for (let i = 0; i < NAME_WEIGHT; i++) words.push(...tokenize(name));
  for (let i = 0; i < CATEGORY_WEIGHT; i++) words.push(...tokenize(categories));
  for (let i = 0; i < DESCRIPTION_WEIGHT; i++) words.push(...tokenize(description));
  return words;
}

/** Step 3: build a TF-IDF vector for every product. */
function buildTfIdfVectors(allTokens: string[][]): Vector[] {
  const totalDocs = allTokens.length;

  // How many products contain each word
  const docFrequency = new Map<string, number>();
  for (const tokens of allTokens) {
    for (const word of Array.from(new Set(tokens))) {
      docFrequency.set(word, (docFrequency.get(word) ?? 0) + 1);
    }
  }

  return allTokens.map((tokens) => {
    const counts = new Map<string, number>();
    for (const word of tokens) counts.set(word, (counts.get(word) ?? 0) + 1);

    const vector: Vector = new Map();
    counts.forEach((count, word) => {
      const tf = count / tokens.length;
      const idf = Math.log(totalDocs / (1 + (docFrequency.get(word) ?? 0))) + 1;
      vector.set(word, tf * idf);
    });
    return vector;
  });
}

/** Step 4: cosine similarity between two vectors (0..1). */
export function cosineSimilarity(a: Vector, b: Vector): number {
  let dot = 0;
  a.forEach((value, word) => {
    const other = b.get(word);
    if (other) dot += value * other;
  });

  const magnitude = (v: Vector) => Math.sqrt(Array.from(v.values()).reduce((sum, x) => sum + x * x, 0));
  const denominator = magnitude(a) * magnitude(b);
  return denominator === 0 ? 0 : dot / denominator;
}

/** Step 5: price similarity (0..1). Same price = 1. */
export function priceSimilarity(a: ProductSchema, b: ProductSchema): number {
  const priceA = a.on_sale && a.sale_price ? a.sale_price : a.price;
  const priceB = b.on_sale && b.sale_price ? b.sale_price : b.price;
  if (!priceA || !priceB) return 0;
  return 1 - Math.abs(priceA - priceB) / Math.max(priceA, priceB);
}

/** Step 6: rank every other product and return the top `limit`. */
export function getRecommendations(
  target: ProductSchema,
  allProducts: ProductSchema[],
  limit = 4
): Recommendation[] {
  const vectors = buildTfIdfVectors(allProducts.map(productToTokens));
  const targetIndex = allProducts.findIndex((p) => p._id === target._id);
  if (targetIndex === -1) return [];
  const targetVector = vectors[targetIndex];

  return allProducts
    .map((product, i) => ({
      product,
      score:
        TEXT_SCORE_WEIGHT * cosineSimilarity(targetVector, vectors[i]) +
        PRICE_SCORE_WEIGHT * priceSimilarity(target, product)
    }))
    .filter(({ product }) => product._id !== target._id)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
