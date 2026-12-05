
"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "../lib/siteConfig";

export default function CategoryShowcase({ onSelect }) {
  const cards = SITE_CONFIG.categoryCards || [];
  const [activeIndex, setActiveIndex] = useState(0);

  const totalCards = cards.length;

  useEffect(() => {
    if (totalCards <= 4) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % totalCards);
    }, 3000);

    return () => clearInterval(interval);
  }, [totalCards]);

  const visibleCards = Array.from(
    { length: Math.min(4, totalCards) },
    (_, index) => cards[(activeIndex + index) % totalCards]
  );

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % totalCards);
  };

  const previousSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + totalCards) % totalCards
    );
  };

  if (!totalCards) return null;

  return (
    <section className="mx-auto max-w-[1600px] overflow-hidden px-4 py-12 lg:px-8">

      {/* SECTION HEADER */}
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-extrabold tracking-[0.3em] text-rose-600">
            EXPLORE YOUR STYLE
          </p>

          <h2 className="text-3xl font-black tracking-tight text-[#282C3F] dark:text-white">
            Shop by Category
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Find your next favourite look.
          </p>
        </div>

        {/* CONTROLS */}
        {totalCards > 4 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous categories"
              className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:bg-gray-900"
            >
              ←
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next categories"
              className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-white text-lg transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:bg-gray-900"
            >
              →
            </button>
          </div>
        )}
      </div>

      {/* FOUR VISIBLE CATEGORY CARDS */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">

        {visibleCards.map((card, index) => {
          const image = card.image || card.img;
          const title = card.title || card.name || card.category;
          const description =
            card.description || card.subtitle || "Explore the collection";

          return (
            <button
              key={`${title}-${activeIndex}-${index}`}
              type="button"
              onClick={() => onSelect?.(card.category || title)}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-gray-200 text-left"
            >
              {/* IMAGE */}
              {image && (
                <img
                  src={image}
                  alt={title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              )}

              {/* FALLBACK */}
              {!image && (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-300 to-gray-600" />
              )}

              {/* DARK OVERLAY */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

              {/* CONTENT */}
              <div className="absolute bottom-0 left-0 w-full p-4 text-white sm:p-6">
                <h3 className="text-xl font-black sm:text-2xl">
                  {title}
                </h3>

                <p className="mt-2 line-clamp-2 text-xs text-white/90 sm:text-sm">
                  {description}
                </p>

                <p className="mt-5 text-xs font-extrabold tracking-[0.15em]">
                  SHOP NOW →
                </p>

                <span className="mt-4 block h-[3px] w-10 bg-rose-500 transition-all duration-300 group-hover:w-20" />
              </div>
            </button>
          );
        })}
      </div>

      {/* SLIDE INDICATORS */}
      {totalCards > 4 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {cards.map((card, index) => (
            <button
              key={card.category || card.title || index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show category set ${index + 1}`}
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
