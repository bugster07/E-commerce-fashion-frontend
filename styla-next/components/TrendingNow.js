
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const inr = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN");

const getDiscount = (product) => {
  if (
    !product.mrp ||
    !product.price ||
    product.mrp <= product.price
  ) {
    return 0;
  }

  return Math.round(
    (1 - product.price / product.mrp) * 100
  );
};

function ProductImage({ product, className = "" }) {
  return (
    <div
      className={`group relative overflow-hidden bg-gradient-to-br ${
        product.g || "from-gray-100 to-gray-300"
      } ${className}`}
    >
      <div className="absolute inset-0 flex items-center justify-center text-6xl">
        {product.e || "👕"}
      </div>

      {product.image && (
        <img
          src={product.image}
          alt={product.name || "Fashion product"}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(event) => {
            event.currentTarget.style.display = "none";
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
  sort = "rel",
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
    <section
      id="products"
      className="mx-auto max-w-[1500px] scroll-mt-24 px-4 py-10 lg:px-8"
      aria-label="Trending products"
    >
      {/* SECTION HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] font-extrabold tracking-[0.25em] text-rose-600">
            DISCOVER YOUR STYLE
          </p>

          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white sm:text-2xl">
            {cat === "All" ? "Trending Now" : cat}
          </h2>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {products.length} products available
          </p>
        </div>

        {/* SORTING */}
        {setSort && (
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs outline-none transition focus:border-rose-500 focus:ring-1 focus:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white sm:text-sm"
            aria-label="Sort products"
          >
            <option value="rel">Recommended</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        )}
      </div>

      {/* PRODUCT GRID */}
      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 px-4 py-16 text-center dark:border-gray-700">
          <p className="text-3xl">🛍️</p>

          <h3 className="mt-3 text-base font-bold text-gray-800 dark:text-white">
            No products found
          </h3>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Try another search or category.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {visibleProducts.map((p) => {
              const discount = getDiscount(p);
              const isWishlisted = wish.includes(p.id);

              return (
                <article
                  key={p.id}
                  className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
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
                        className="h-44 sm:h-64"
                      />
                    </Link>

                    {/* DISCOUNT */}
                    {discount > 0 && (
                      <span className="absolute bottom-3 left-3 rounded bg-rose-600 px-2 py-1 text-[10px] font-bold text-white">
                        {discount}% OFF
                      </span>
                    )}

                    {/* WISHLIST */}
                    <button
                      type="button"
                      onClick={() => onWish?.(p.id)}
                      aria-label={
                        isWishlisted
                          ? `Remove ${p.name} from wishlist`
                          : `Add ${p.name} to wishlist`
                      }
                      aria-pressed={isWishlisted}
                      className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-lg shadow-sm transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      {isWishlisted ? "❤️" : "🤍"}
                    </button>

                    {/* RATING */}
                    {p.rating != null && (
                      <span className="absolute bottom-3 right-3 rounded bg-white/95 px-2 py-1 text-[10px] font-bold text-gray-800">
                        ★ {p.rating}
                      </span>
                    )}
                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="p-3">
                    <Link
                      href={`/product/${p.id}`}
                      className="block"
                    >
                      <h3 className="truncate text-sm font-bold text-gray-900 transition hover:text-rose-600 dark:text-white">
                        {p.brand}
                      </h3>

                      <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                        {p.name}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                        <b className="text-gray-900 dark:text-white">
                          {inr(p.price)}
                        </b>

                        {p.mrp > p.price && (
                          <>
                            <s className="text-gray-400">
                              {inr(p.mrp)}
                            </s>

                            <span className="font-semibold text-rose-600">
                              ({discount}% off)
                            </span>
                          </>
                        )}
                      </div>
                    </Link>

                    {/* ADD TO BAG */}
                    <button
                      type="button"
                      onClick={() => onAdd?.(p.id)}
                      className="mt-3 w-full rounded bg-rose-600 py-2.5 text-[10px] font-bold tracking-wider text-white transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 sm:text-xs"
                    >
                      ADD TO BAG
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* VIEW MORE / VIEW LESS */}
          {products.length > 4 && (
            <div className="mt-9 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  if (showAll) {
                    setShowAll(false);

                    document.getElementById("products")?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  } else {
                    setShowAll(true);
                  }
                }}
                className="rounded-md border border-rose-600 px-8 py-3 text-[10px] font-extrabold tracking-widest text-rose-600 transition hover:bg-rose-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:text-xs"
              >
                {showAll ? "VIEW LESS ↑" : "VIEW MORE ↓"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
