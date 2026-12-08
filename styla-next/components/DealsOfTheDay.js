
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const inr = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN");

const getDiscount = (product) => {
  if (!product.mrp || product.mrp <= product.price) return 0;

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
      {/* IMAGE FALLBACK */}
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

export default function DealsOfTheDay({
  products = [],
  wish = [],
  onAdd,
  onWish,
}) {
  const [dealIndex, setDealIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // GET TOP 5 DISCOUNTED PRODUCTS
  const dealProducts = useMemo(() => {
    return [...products]
      .filter(
        (product) =>
          Number(product.mrp) > Number(product.price) &&
          Number(product.price) > 0
      )
      .sort(
        (a, b) => getDiscount(b) - getDiscount(a)
      )
      .slice(0, 5);
  }, [products]);

  const totalDeals = dealProducts.length;
  const visibleCount = Math.min(4, totalDeals);

  // KEEP INDEX VALID WHEN PRODUCTS CHANGE
  useEffect(() => {
    setDealIndex((current) =>
      totalDeals > 0 ? current % totalDeals : 0
    );
  }, [totalDeals]);

  // AUTOMATIC DEAL ROTATION
  useEffect(() => {
    if (paused || totalDeals <= 4) return;

    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (mediaQuery.matches) return;

    const interval = setInterval(() => {
      setDealIndex(
        (current) => (current + 1) % totalDeals
      );
    }, 3500);

    return () => clearInterval(interval);
  }, [paused, totalDeals]);

  // FOUR VISIBLE PRODUCTS
  const visibleDeals = Array.from(
    { length: visibleCount },
    (_, index) =>
      dealProducts[(dealIndex + index) % totalDeals]
  );

  const nextDeal = () => {
    setDealIndex(
      (current) => (current + 1) % totalDeals
    );
  };

  const previousDeal = () => {
    setDealIndex(
      (current) =>
        (current - 1 + totalDeals) % totalDeals
    );
  };

  if (totalDeals === 0) return null;

  return (
    <section
      className="mx-auto max-w-[1500px] px-4 py-10 lg:px-8"
      aria-label="Deals of the day"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
    >
      {/* SECTION HEADER */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
            LIMITED TIME OFFERS
          </p>

          <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
            Deals of the Day
          </h2>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
            Grab your favourites before these deals are gone.
          </p>
        </div>

        {/* NAVIGATION */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              document.getElementById("products")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
            className="text-[10px] font-extrabold tracking-wider text-rose-600 transition hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:text-xs"
          >
            VIEW ALL PRODUCTS →
          </button>

          {totalDeals > 4 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={previousDeal}
                aria-label="Previous deals"
                className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white sm:h-10 sm:w-10"
              >
                ←
              </button>

              <button
                type="button"
                onClick={nextDeal}
                aria-label="Next deals"
                className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white sm:h-10 sm:w-10"
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* PRODUCT CARDS */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {visibleDeals.map((p) => {
          const discount = getDiscount(p);
          const isWishlisted = wish.includes(p.id);

          return (
            <article
              key={p.id}
              className="group overflow-hidden rounded-xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="relative">
                {/* PRODUCT IMAGE */}
                <Link
                  href={`/product/${p.id}`}
                  aria-label={`View ${p.name} details`}
                  className="block"
                >
                  <ProductImage
                    product={p}
                    className="h-44 sm:h-60"
                  />
                </Link>

                {/* DISCOUNT */}
                <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded bg-rose-600 px-2 py-1 text-[10px] font-extrabold text-white">
                  {discount}% OFF
                </span>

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
                  className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-base shadow-sm transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  {isWishlisted ? "❤️" : "🤍"}
                </button>

                {/* RATING */}
                {p.rating != null && (
                  <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded bg-white/95 px-2 py-1 text-[10px] font-bold text-gray-800">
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
                  className="mt-3 w-full rounded-md bg-[#282C3F] py-2.5 text-[10px] font-extrabold tracking-wider text-white transition hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 sm:text-xs"
                >
                  ADD TO BAG
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* CAROUSEL INDICATORS */}
      {totalDeals > 4 && (
        <div className="mt-6 flex justify-center gap-2">
          {dealProducts.map((product, index) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setDealIndex(index)}
              aria-label={`Show deal starting from product ${index + 1}`}
              aria-current={dealIndex === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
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
