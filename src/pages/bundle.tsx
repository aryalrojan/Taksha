import React, { useContext, useState } from "react";
import { GetStaticProps } from "next";
import client from "lib/sanity/client";
import allProductsQuery from "lib/sanity/queries/all_products";
import { ProductSchema } from "lib/interfaces";
import { bestBundle, BundleResult } from "lib/algorithms/knapsack";
import MetaHead from "components/MetaHead";
import ProductList from "components/ProductList/ProductList";
import CartItemsContext from "contexts/cartItemsContext";
import CartVisibilityContext from "contexts/cartVisibilityContext";
import Types from "reducers/cart/types";

const MAX_BUDGET = 5000; // keeps the DP table small

interface BundleProps {
  products: ProductSchema[];
}

const Bundle: React.FC<BundleProps> = ({ products }) => {
  const [budget, setBudget] = useState("150");
  const [result, setResult] = useState<BundleResult | null>(null);
  const { dispatch } = useContext(CartItemsContext);
  const { toggleCartVisibility } = useContext(CartVisibilityContext);

  const findBundle = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Math.min(Number(budget) || 0, MAX_BUDGET);
    setResult(bestBundle(products, amount));
  };

  const addBundleToCart = () => {
    result?.products.forEach((product) =>
      dispatch({ type: Types.addToCart, payload: { ...product } })
    );
    toggleCartVisibility();
  };

  const money = (n: number) => `$${Number(n.toFixed(2))}`;

  return (
    <>
      <MetaHead title="Budget Bundle" description="Get the most worth for your money." />
      <h1 className="main-heading text-center">Build a bundle within your budget</h1>
      <p className="text-center text-gray-600 mb-8">
        Enter your budget and we&apos;ll pick the products that give you the most worth for
        your money.
      </p>

      <form onSubmit={findBundle} className="flex justify-center items-center gap-3 mb-12">
        <label htmlFor="budget" className="text-lg">Budget: $</label>
        <input
          id="budget"
          type="number"
          min={1}
          max={MAX_BUDGET}
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="border-2 border-black px-3 py-2 w-32"
        />
        <button
          type="submit"
          className="bg-black px-6 py-3 text-white text-xs uppercase hover:bg-white hover:text-black border-black border-2 transition-colors duration-500"
        >
          Find best bundle
        </button>
      </form>

      {result && result.products.length === 0 && (
        <p className="text-center text-gray-600">No products fit in that budget. Try a bigger one.</p>
      )}

      {result && result.products.length > 0 && (
        <>
          <div className="text-center mb-10">
            <p className="text-xl mb-2">
              Pay <strong>{money(result.totalPaid)}</strong>, get{" "}
              <strong>{money(result.totalWorth)}</strong> worth of products
              {result.savings > 0 && (
                <span className="text-red-600">, save {money(result.savings)}</span>
              )}
            </p>
            <p className="text-gray-500 text-sm mb-5">
              {result.products.length} products, {money(Number(budget) - result.totalPaid)} of your budget left
            </p>
            <button
              onClick={addBundleToCart}
              className="bg-black px-6 py-3 text-white text-xs uppercase hover:bg-white hover:text-black border-black border-2 transition-colors duration-500"
            >
              Add bundle to cart
            </button>
          </div>
          <ProductList products={result.products} />
        </>
      )}
    </>
  );
};

export const getStaticProps: GetStaticProps = async () => {
  const products = await client.fetch(allProductsQuery);
  return {
    props: { products: products ?? [] },
    revalidate: 60
  };
};

export default Bundle;
