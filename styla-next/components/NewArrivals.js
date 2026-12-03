
"use client";

import { PRODUCTS } from "../lib/data";

const inr = (n) => "₹" + n.toLocaleString("en-IN");

export default function NewArrivals({
  wish = [],
  onAdd,
  onWish,
}) {
  const newProducts = [...PRODUCTS].slice(-5).reverse();

  const getDiscount = (product) => {
    if (!product.mrp || product.mrp <= product.price) return 0;

    return Math.round(
      (1 - product.price / product.mrp) * 100
    );
  };

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-12 lg:px-8">
      {/* Heading */}
      <div className="mb-8 flex items-end justify-between gap-3">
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

        <span className="hidden text-xs font-bold tracking-wider text-rose-600 sm:block">
          NEW COLLECTION →
        </span>
      </div>

      {/* Products */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {newProducts.map((p) => (
          <article
            key={p.id}
            className="group overflow-hidden rounded-xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
          >
            {/* Product Image */}
            <div
              className={`relative h-44 overflow-hidden bg-gradient-to-br sm:h-60 ${p.g}`}
            >
              {/* Fallback Emoji */}
              <div className="absolute inset-0 flex items-center justify-center text-6xl sm:text-7xl">
                {p.e}
              </div>

              {/* Actual Product Photo */}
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

              <span className="absolute left-2 top-2 z-10 rounded bg-emerald-600 px-2 py-1 text-[9px] font-extrabold tracking-wider text-white">
                NEW
              </span>

              {/* Wishlist */}
              <button
                type="button"
                onClick={() => onWish?.(p.id)}
                aria-label={
                  wish.includes(p.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-base shadow-sm transition hover:scale-110"
              >
                {wish.includes(p.id) ? "❤️" : "🤍"}
              </button>

              {/* Rating */}
              <span className="absolute bottom-2 left-2 z-10 rounded bg-white/90 px-2 py-1 text-[10px] font-bold text-gray-800">
                ★ {p.rating}
              </span>
            </div>

            {/* Details */}
            <div className="p-3">
              <h3 className="truncate text-sm font-extrabold text-[#282C3F] dark:text-white">
                {p.brand}
              </h3>

              <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                {p.name}
              </p>

              {/* Pricing */}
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

              {/* Add to Bag */}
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
    </section>
  );
}
