
"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Package,
  TrendingUp,
  AlertTriangle,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";

const formatCurrency = (value) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};

const getProductImage = (product) => {
  const primary = product.primary_image;

  if (typeof primary === "string") return primary;
  if (primary?.image) return primary.image;

  const firstImage = product.images?.[0];

  if (typeof firstImage === "string") return firstImage;
  if (firstImage?.image) return firstImage.image;

  return null;
};

const getCategory = (product) => {
  if (product.category_name) return product.category_name;

  if (typeof product.category === "object") {
    return product.category?.name || "Uncategorized";
  }

  return "Uncategorized";
};

export default function TopProducts({
  products = [],
  title = "Top Selling Products",
  subtitle = "Your best performing products",
  showViewAll = true,
  loading = false,
  error = "",
  onRetry,
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-gray-900">
            {title}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            {subtitle}
          </p>
        </div>

        {showViewAll && (
          <Link
            href="/seller/products"
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700"
          >
            View All
            <ArrowUpRight size={15} />
          </Link>
        )}
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-14">
          <RefreshCw
            size={24}
            className="animate-spin text-red-500"
          />

          <p className="mt-3 text-xs text-gray-400">
            Loading products...
          </p>
        </div>
      ) : error ? (
        /* Error State */
        <div className="py-12 text-center">
          <p className="text-sm font-semibold text-red-600">
            Unable to load products
          </p>

          <p className="mt-1 text-xs text-gray-400">
            {error}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 text-xs font-bold text-red-600 underline"
            >
              Try Again
            </button>
          )}
        </div>
      ) : products.length > 0 ? (
        /* Product List */
        <div className="mt-6 space-y-3">
          {products.map((product, index) => {
            const image = getProductImage(product);
            const category = getCategory(product);

            const stock =
              product.stock === null ||
              product.stock === undefined
                ? null
                : Number(product.stock);

            const sold =
              product.sales_count ??
              product.total_sales ??
              product.sold ??
              null;

            const revenue =
              product.revenue ??
              product.total_revenue ??
              null;

            const productName =
              product.name || "Untitled Product";

            return (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-gray-200 hover:bg-gray-50"
              >
                {/* Product Information */}
                <div className="flex min-w-0 items-center gap-3">

                  {/* Ranking */}
                  <span className="w-5 shrink-0 text-xs font-bold text-gray-400">
                    #{index + 1}
                  </span>

                  {/* Product Image */}
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-gray-400">
                    {image ? (
                      <img
                        src={image}
                        alt={productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={19} />
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="min-w-0">
                    <Link
                      href={`/seller/products/${product.id}`}
                      className="block truncate text-xs font-bold text-gray-800 hover:text-red-600"
                    >
                      {productName}
                    </Link>

                    <p className="mt-1 text-[10px] text-gray-400">
                      {category}
                    </p>

                    <div className="mt-1 flex items-center gap-1">
                      <TrendingUp
                        size={11}
                        className="text-gray-400"
                      />

                      <span className="text-[10px] font-semibold text-gray-500">
                        {sold !== null
                          ? `${sold} units sold`
                          : "Sales data unavailable"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Revenue and Stock */}
                <div className="ml-auto text-right">
                  <p className="text-xs font-extrabold text-gray-900">
                    {formatCurrency(revenue)}
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    Revenue
                  </p>

                  <div className="mt-2 flex items-center justify-end gap-1">
                    {stock === null ? (
                      <span className="text-[10px] text-gray-400">
                        Stock unavailable
                      </span>
                    ) : stock <= 10 ? (
                      <>
                        <AlertTriangle
                          size={12}
                          className="text-red-500"
                        />

                        <span className="text-[10px] font-bold text-red-500">
                          {stock} left
                        </span>
                      </>
                    ) : (
                      <>
                        <Package
                          size={12}
                          className="text-gray-400"
                        />

                        <span className="text-[10px] font-medium text-gray-500">
                          {stock} in stock
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="py-12 text-center">
          <Package
            size={30}
            className="mx-auto text-gray-300"
          />

          <p className="mt-3 text-sm font-semibold text-gray-500">
            No products found
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Your products will appear here once available.
          </p>

          <Link
            href="/seller/products/add"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-700"
          >
            <Package size={14} />
            Add Product
          </Link>
        </div>
      )}
    </section>
  );
}
