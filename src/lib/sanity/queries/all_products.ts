import groq from "groq";

const allProductsQuery = groq`
  *[_type == "product"]{
    _id,
    name,
    "slug": slug.current,
    description,
    featured_image,
    price,
    on_sale,
    sale_price,
    "categories": categories[]->{
      title,
      'slug': slug.current
    },
    sku
  }
`;

export default allProductsQuery;
