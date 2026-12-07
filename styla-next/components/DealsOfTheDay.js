
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const inr = (n) => "₹" + n.toLocaleString("en-IN");

const getDiscount = (product) => {
  if (!product.mrp || product.mrp <= product.price) return 0;
  return Math.round((1 - product.price / product.mrp) * 100);
};

function ProductImage({ product, className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${product.g} ${className}`}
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

export default function DealsOfTheDay({
  products = [],
  wish = [],
  onAdd,
  onWish,
}) {
  const [dealIndex, setDealIndex] = useState(0);

  // GET TOP 5 DISCOUNTED PRODUCTS
  const dealProducts = useMemo(() => {
    return [...products]
      .filter((p) => p.mrp > p.price)
      .sort((a, b) => getDiscount(b) - getDiscount(a))
      .slice(0, 5);
  }, [products]);

  // AUTOMATIC DEAL ROTATION
  useEffect(() => {
    if (dealProducts.length <= 4) return;

    const interval = setInterval(() => {
      setDealIndex(
        (current) => (current + 1) % dealProducts.length
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [dealProducts.length]);

  // FOUR VISIBLE PRODUCTS
  const visibleDeals = Array.from(
    { length: Math.min(4, dealProducts.length) },
    (_, index) =>
      dealProducts[
        (dealIndex + index) % dealProducts.length
      ]
  );

  // NEXT DEAL
  const nextDeal = () => {
    setDealIndex(
      (current) => (current + 1) % dealProducts.length
    );
  };

  // PREVIOUS DEAL
  const previousDeal = () => {
    setDealIndex(
      (current) =>
        (current - 1 + dealProducts.length) %
        dealProducts.length
    );
  };

  if (dealProducts.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-10 lg:px-8">
      {/* SECTION HEADER */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
            LIMITED TIME OFFERS
          </p>

          <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
            Deals of the Day
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Grab your favourites before these deals are gone.
          </p>
        </div>

        {/* CAROUSEL CONTROLS */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              document.getElementById("products")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="text-xs font-extrabold tracking-wider text-rose-600 transition hover:text-rose-700"
          >
            VIEW ALL PRODUCTS →
          </button>

          {dealProducts.length > 4 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={previousDeal}
                aria-label="Previous deals"
                className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                ←
              </button>

              <button
                type="button"
                onClick={nextDeal}
                aria-label="Next deals"
                className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* PRODUCT CARDS */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {visibleDeals.map((p) => (
          <article
            key={p.id}
            className="group overflow-hidden rounded-xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="relative">
              {/* CLICKABLE PRODUCT IMAGE */}
              <Link
                href={`/product/${p.id}`}
                className="block"
              >
                <ProductImage
                  product={p}
                  className="h-44 sm:h-60"
                />
              </Link>

              {/* DISCOUNT */}
              <span className="absolute bottom-3 left-3 z-10 rounded bg-rose-600 px-2 py-1 text-[10px] font-extrabold text-white">
                {getDiscount(p)}% OFF
              </span>

              {/* WISHLIST */}
              <button
                type="button"
                onClick={() => onWish?.(p.id)}
                aria-label={
                  wish.includes(p.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-base shadow-sm transition hover:scale-110"
              >
                {wish.includes(p.id) ? "❤️" : "🤍"}
              </button>

              {/* RATING */}
              <span className="absolute bottom-3 right-3 z-10 rounded bg-white/90 px-2 py-1 text-[10px] font-bold text-gray-800">
                ★ {p.rating}
              </span>
            </div>

            <div className="p-3">
              {/* CLICKABLE PRODUCT DETAILS */}
              <Link
                href={`/product/${p.id}`}
                className="block"
              >
                <h3 className="truncate text-sm font-extrabold text-[#282C3F] transition hover:text-rose-600 dark:text-white">
                  {p.brand}
                </h3>

                <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                  {p.name}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                    {inr(p.price)}
                  </span>

                  <s className="text-[10px] text-gray-400">
                    {inr(p.mrp)}
                  </s>
                </div>

                <p className="mt-1 text-[10px] font-bold text-rose-600">
                  You save {inr(p.mrp - p.price)}
                </p>
              </Link>

              {/* ADD TO BAG */}
              <button
                type="button"
                onClick={() => onAdd?.(p.id)}
                className="mt-3 w-full rounded-md bg-[#282C3F] py-2.5 text-[10px] font-extrabold tracking-wider text-white transition hover:bg-rose-600 sm:text-xs"
              >
                ADD TO BAG
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* CAROUSEL INDICATORS */}
      {dealProducts.length > 4 && (
        <div className="mt-6 flex justify-center gap-2">
          {dealProducts.map((product, index) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setDealIndex(index)}
              aria-label={`Show deal starting from product ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                dealIndex === index
                  ? "w-8 bg-rose-600"
                  : "w-2 bg-gray-300 dark:bg-gray-700"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
