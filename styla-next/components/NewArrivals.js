
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRODUCTS } from "../lib/data";

const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default function NewArrivals({ wish = [], onAdd, onWish }) {
  // Current data source: last five products in PRODUCTS.
  // Actual newest-first ordering requires a product date field.
  const newProducts = [...PRODUCTS].slice(-5).reverse();

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const totalProducts = newProducts.length;
  const visibleCount = Math.min(4, totalProducts);

  useEffect(() => {
    setActiveIndex((current) =>
      totalProducts > 0 ? current % totalProducts : 0
    );
  }, [totalProducts]);

  // Automatic carousel.
  useEffect(() => {
    if (paused || totalProducts <= 4) return;

    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (mediaQuery.matches) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % totalProducts);
    }, 3500);

    return () => clearInterval(interval);
  }, [paused, totalProducts]);

  const visibleProducts = Array.from(
    { length: visibleCount },
    (_, index) =>
      newProducts[(activeIndex + index) % totalProducts]
  );

  const getDiscount = (product) => {
    if (!product.mrp || product.mrp <= product.price) return 0;

    return Math.round(
      (1 - product.price / product.mrp) * 100
    );
  };

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % totalProducts);
  };

  const previousSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + totalProducts) % totalProducts
    );
  };

  if (!totalProducts) return null;

  return (
    <section
      className="mx-auto max-w-[1500px] px-4 py-10 sm:py-12 lg:px-8"
      aria-label="New fashion arrivals"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
    >
      {/* HEADER */}
      <div className="mb-7 flex items-end justify-between gap-3 sm:mb-8">
        <div>
          <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
            JUST DROPPED
          </p>

          <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
            New Arrivals
          </h2>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
            Fresh styles, new favourites. Explore what's new.
          </p>
        </div>

        {/* CAROUSEL NAVIGATION */}
        {totalProducts > 4 && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous products"
              className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white sm:h-10 sm:w-10"
            >
              ←
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next products"
              className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white sm:h-10 sm:w-10"
            >
              →
            </button>
          </div>
        )}
      </div>

      {/* PRODUCT CARDS */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {visibleProducts.map((p) => {
          const isWishlisted = wish.includes(p.id);
          const discount = getDiscount(p);

          return (
            <article
              key={p.id}
              className="group overflow-hidden rounded-xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
            >
              {/* PRODUCT IMAGE */}
              <div
                className={`relative h-44 overflow-hidden bg-gradient-to-br sm:h-60 ${
                  p.g || "from-gray-100 to-gray-200"
                }`}
              >
                <Link
                  href={`/product/${p.id}`}
                  aria-label={`View ${p.name} details`}
                  className="absolute inset-0 z-0 block"
                >
                  <div className="absolute inset-0 flex items-center justify-center text-6xl sm:text-7xl">
                    {p.e || "👕"}
                  </div>

                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </Link>

                {/* NEW LABEL */}
                <span className="pointer-events-none absolute left-2 top-2 z-10 rounded bg-emerald-600 px-2 py-1 text-[9px] font-extrabold tracking-wider text-white">
                  NEW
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
                  className="absolute right-2 top-2 z-20 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-base shadow-sm transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  {isWishlisted ? "❤️" : "🤍"}
                </button>

                {/* RATING */}
                {p.rating != null && (
                  <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded bg-white/95 px-2 py-1 text-[10px] font-bold text-gray-800">
                    ★ {p.rating}
                  </span>
                )}

                {/* DISCOUNT */}
                {discount > 0 && (
                  <span className="pointer-events-none absolute bottom-2 right-2 z-10 rounded bg-rose-600 px-2 py-1 text-[9px] font-bold text-white">
                    {discount}% OFF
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
                    <b className="text-sm text-gray-900 dark:text-white">
                      {inr(p.price)}
                    </b>

                    {discount > 0 && (
                      <>
                        <s className="text-[10px] text-gray-400">
                          {inr(p.mrp)}
                        </s>

                        <span className="text-[10px] font-bold text-rose-600">
                          {discount}% OFF
                        </span>
                      </>
                    )}
                  </div>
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

      {/* SLIDE INDICATORS */}
      {totalProducts > 4 && (
        <div className="mt-6 flex justify-center gap-2">
          {newProducts.map((product, index) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show products starting at ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                activeIndex === index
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
