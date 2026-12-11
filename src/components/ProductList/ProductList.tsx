import { ProductSchema } from "lib/interfaces";
import ProductItem from "./ProductItem";

interface ProductListProps {
  products: ProductSchema[];
  matchScores?: number[]; // optional 0..1 similarity score per product
}

const ProductList: React.FC<ProductListProps> = ({ products, matchScores }) => {
  return (
    <div className="grid gap-x-1 md:gap-y-14 gap-y-10 lg:grid-cols-4 sm:grid-cols-2 grid-cols-1">
      {products.map((product, i) => (
        <ProductItem
          product={product}
          key={product._id}
          matchScore={matchScores?.[i]}
        />
      ))}
    </div>
  );
};

export default ProductList;
