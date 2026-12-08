
import { notFound } from "next/navigation";
import { PRODUCTS } from "../../../lib/data";
import ProductDetails from "../../../components/ProductDetails";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const productId = Number(id);

  const product = PRODUCTS.find(
    (item) => item.id === productId
  );

  if (!product) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
