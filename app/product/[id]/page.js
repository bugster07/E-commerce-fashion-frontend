
import { notFound } from "next/navigation";
import ProductDetails from "../../../components/ProductDetails";
import { apiRequest } from "../../../lib/api";

export default async function ProductPage({ params }) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  try {
    const response = await apiRequest(
      `catalog/products/${id}/`,
      {
        method: "GET",
      }
    );

    const product = response?.data ?? response;

    if (!product?.id) {
      notFound();
    }

    // Convert API response into the shape
    // currently used by your ProductDetails UI.
    const images = (product.images || [])
      .sort((a, b) => a.display_order - b.display_order)
      .map((item) => item.image)
      .filter(Boolean);

    const primaryImage =
      product.primary_image?.image ||
      product.images?.find((image) => image.is_primary)?.image ||
      images[0] ||
      "";

    const pricing = product.pricing;

    const price = Number(
      pricing?.final_price ??
      product.price_range?.min_price ??
      0
    );

    const mrp = Number(
      pricing?.mrp ?? price
    );

    const attributes = product.attributes || {};

    const colors = Array.isArray(attributes.colors)
      ? attributes.colors
      : Array.isArray(attributes.color)
        ? attributes.color
        : [];

    const normalizedProduct = {
      id: product.id,
      name: product.name || "",
      brand: product.brand_name || "",
      cat: product.category_name || "Products",

      price,
      mrp,

      image: primaryImage,
      images,

      colorImages: {},

      colors: colors.map((color) =>
        typeof color === "string"
          ? color
          : {
              name: color.name || color.value,
              value: color.hex || color.value,
            }
      ),

      description:
        product.description ||
        product.short_description ||
        "",

      material: attributes.material || "",
      fabric: attributes.fabric || "",

      rating: null,
      type: product.category_name || "other",

      attributes,
      variants: product.variants || [],

      isPurchasable: product.is_purchasable,
      sku: product.sku,
    };

    return <ProductDetails product={normalizedProduct} />;

  } catch (error) {
    console.error("Product detail API error:", error);

    notFound();
  }
}
