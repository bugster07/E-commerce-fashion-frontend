
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRODUCTS } from "../lib/data";

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function NewArrivals({ wish = [], onAdd, onWish }) {
  const newProducts = [...PRODUCTS].slice(-5).reverse();

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (newProducts.length <= 4) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % newProducts.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [newProducts.length]);

  const visibleProducts = Array.from(
    { length: Math.min(4, newProducts.length) },
    (_, index) =>
      newProducts[(activeIndex + index) % newProducts.length]
  );

  const getDiscount = (product) => {
    if (!product.mrp || product.mrp <= product.price) return 0;

    return Math.round(
      (1 - product.price / product.mrp) * 100
    );
  };

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % newProducts.length);
  };

  const previousSlide = () => {
    setActiveIndex(
      (current) =>
        (current - 1 + newProducts.length) % newProducts.length
    );
  };

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-12 lg:px-8">

      {/* HEADER */}
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
            JUST DROPPED
          </p>

          <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
            New Arrivals
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Fresh styles, new favourites. Explore what's new.
          </p>
        </div>

        {/* NAVIGATION */}
        {newProducts.length > 4 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous products"
              className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              ←
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next products"
              className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              →
            </button>
          </div>
        )}
      </div>

      {/* PRODUCT CARDS */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {visibleProducts.map((p) => (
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
                className="absolute inset-0 block"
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
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </Link>

              <span className="pointer-events-none absolute left-2 top-2 z-10 rounded bg-emerald-600 px-2 py-1 text-[9px] font-extrabold tracking-wider text-white">
                NEW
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
                className="absolute right-2 top-2 z-20 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-base shadow-sm transition hover:scale-110"
              >
                {wish.includes(p.id) ? "❤️" : "🤍"}
              </button>

              {/* RATING */}
              <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded bg-white/90 px-2 py-1 text-[10px] font-bold text-gray-800">
                ★ {p.rating}
              </span>
            </div>

            {/* PRODUCT DETAILS */}
            <div className="p-3">
              <Link
                href={`/product/${p.id}`}
                className="block"
              >
                <h3 className="truncate text-sm font-extrabold text-[#282C3F] hover:text-rose-600 dark:text-white">
                  {p.brand}
                </h3>

                <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                  {p.name}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <b className="text-sm text-gray-900 dark:text-white">
                    {inr(p.price)}
                  </b>

                  {p.mrp > p.price && (
                    <>
                      <s className="text-[10px] text-gray-400">
                        {inr(p.mrp)}
                      </s>

                      <span className="text-[10px] font-bold text-rose-600">
                        {getDiscount(p)}% OFF
                      </span>
                    </>
                  )}
                </div>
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

      {/* INDICATORS */}
      {newProducts.length > 4 && (
        <div className="mt-6 flex justify-center gap-2">
          {newProducts.map((product, index) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show products starting at ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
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
