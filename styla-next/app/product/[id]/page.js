
import { notFound } from "next/navigation";
import { PRODUCTS } from "../../../lib/data";
import ProductDetails from "../../../components/ProductDetails";

export default function ProductPage({ params }) {
  const productId = Number(params.id);

  const product = PRODUCTS.find(
    (item) => item.id === productId
  );

  if (!product) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
