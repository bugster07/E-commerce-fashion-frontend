
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const inr = (n) => "₹" + n.toLocaleString("en-IN");

const getDiscount = (product) => {
  if (!product.mrp || product.mrp <= product.price) return 0;

  return Math.round((1 - product.price / product.mrp) * 100);
};

function ProductImage({ product, className = "" }) {
  return (
    <div
      className={`group relative overflow-hidden bg-gradient-to-br ${product.g} ${className}`}
    >
      <div className="absolute inset-0 flex items-center justify-center text-6xl">
        {product.e}
      </div>

      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      )}
    </div>
  );
}

export default function TrendingNow({
  products = [],
  wish = [],
  onAdd,
  onWish,
  sort,
  setSort,
  cat = "All",
}) {
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(false);
  }, [products]);

  const visibleProducts = showAll
    ? products
    : products.slice(0, 4);

  return (
    <main
      id="products"
      className="mx-auto max-w-[1500px] px-4 py-10 lg:px-8"
    >
      {/* SECTION HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white sm:text-2xl">
            {cat === "All" ? "Trending Now" : cat}
          </h2>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {products.length} products available
          </p>
        </div>

        {/* SORTING */}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          aria-label="Sort products"
        >
          <option value="rel">Recommended</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* PRODUCT GRID */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
        {products.length === 0 && (
          <p className="col-span-full py-16 text-center text-gray-500 dark:text-gray-400">
            No products found. Try another search or category.
          </p>
        )}

        {visibleProducts.map((p) => (
          <article
            key={p.id}
            className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
          >
            {/* PRODUCT IMAGE */}
            <div className="relative">
              <Link
                href={`/product/${p.id}`}
                aria-label={`View ${p.name} details`}
                className="block"
              >
                <ProductImage
                  product={p}
                  className="h-48 cursor-pointer sm:h-64"
                />
              </Link>

              {/* WISHLIST */}
              <button
                type="button"
                onClick={() => onWish(p.id)}
                aria-label={
                  wish.includes(p.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm dark:bg-gray-900/90"
              >
                {wish.includes(p.id) ? "❤️" : "🤍"}
              </button>

              {/* RATING */}
              <span className="absolute bottom-3 left-3 z-10 rounded bg-white/90 px-2 py-1 text-xs font-semibold dark:bg-gray-900/90">
                ★ {p.rating}
              </span>
            </div>

            {/* PRODUCT DETAILS */}
            <div className="p-3">
              <Link
                href={`/product/${p.id}`}
                className="block"
              >
                <h3 className="truncate text-sm font-bold text-gray-900 hover:text-rose-600 dark:text-white">
                  {p.brand}
                </h3>

                <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                  {p.name}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1 text-xs">
                  <b className="text-gray-900 dark:text-white">
                    {inr(p.price)}
                  </b>

                  <s className="text-gray-400">
                    {inr(p.mrp)}
                  </s>

                  {p.mrp > 0 && (
                    <span className="font-semibold text-rose-600">
                      ({getDiscount(p)}% off)
                    </span>
                  )}
                </div>
              </Link>

              {/* ADD TO BAG */}
              <button
                type="button"
                onClick={() => onAdd(p.id)}
                className="mt-4 w-full rounded bg-rose-600 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
              >
                ADD TO BAG
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* VIEW MORE / VIEW LESS */}
      {products.length > 4 && (
        <div className="mt-9 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setShowAll((current) => !current);

              if (showAll) {
                document.getElementById("products")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }}
            className="rounded-md border border-rose-600 px-8 py-3 text-xs font-extrabold tracking-widest text-rose-600 transition hover:bg-rose-600 hover:text-white"
          >
            {showAll ? "VIEW LESS ↑" : "VIEW MORE ↓"}
          </button>
        </div>
      )}
    </main>
  );
}
