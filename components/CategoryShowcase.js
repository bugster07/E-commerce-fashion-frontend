
"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SITE_CONFIG } from "../lib/siteConfig";

export default function CategoryShowcase({ onSelect }) {
  const cards = SITE_CONFIG.categoryCards || [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const totalCards = cards.length;
  const visibleCount = Math.min(4, totalCards);

  useEffect(() => {
    setActiveIndex((current) =>
      totalCards > 0 ? current % totalCards : 0
    );
  }, [totalCards]);

  useEffect(() => {
    if (paused || totalCards <= 4) return;

    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (mediaQuery.matches) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % totalCards);
    }, 2000);

    return () => clearInterval(interval);
  }, [paused, totalCards]);

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % totalCards);
  };

  const previousSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + totalCards) % totalCards
    );
  };

  if (!totalCards) return null;

  const visibleCards = Array.from(
    { length: visibleCount },
    (_, index) => cards[(activeIndex + index) % totalCards]
  );

  return (
    <section
      className="mx-auto max-w-[1600px] px-4 py-10 sm:py-12 lg:px-8"
      aria-label="Shop fashion by category"
    >
      {/* SECTION HEADER */}
      <div className="mb-7 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="mb-2 text-[10px] font-extrabold tracking-[0.25em] text-rose-600 sm:text-xs sm:tracking-[0.3em]">
            EXPLORE YOUR STYLE
          </p>

          <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
            Shop by Category
          </h2>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
            Find your next favourite look.
          </p>
        </div>

        {/* CAROUSEL CONTROLS */}
        {totalCards > 4 && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous categories"
              className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-gray-800 transition hover:border-rose-500 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white sm:h-10 sm:w-10"
            >
              <ChevronLeft size={22} strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next categories"
              className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-gray-800 transition hover:border-rose-500 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white sm:h-10 sm:w-10"
            >
              <ChevronRight size={22} strokeWidth={1.8} />
            </button>
          </div>
        )}
      </div>

      {/* CATEGORY CARDS */}
      <div
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        aria-live="polite"
        aria-atomic="true"
      >
        {visibleCards.map((card, index) => {
          const image = card.image || card.img;
          const title =
            card.title || card.name || card.category || "Collection";

          const description =
            card.description ||
            card.subtitle ||
            "Explore the collection";

          return (
            <button
              key={`${card.category || title}-${index}`}
              type="button"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onClick={() => onSelect?.(card.category || title)}
              aria-label={`Shop ${title}`}
              className="group relative z-0 aspect-[3/4] overflow-hidden rounded-xl bg-gray-200 text-left shadow-sm transition-all duration-300 ease-out hover:z-10 hover:scale-[1.03] hover:shadow-xl focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100 sm:rounded-2xl"
            >
              {/* CATEGORY IMAGE */}
              {image ? (
                <img
                  src={image}
                  alt={title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-300 via-gray-400 to-gray-700" />
              )}

              {/* DARK GRADIENT */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent transition-colors duration-300 group-hover:from-black/90" />

              {/* CARD CONTENT */}
              <div className="absolute bottom-0 left-0 w-full p-3 text-white sm:p-5 lg:p-6">
                <h3 className="text-lg font-black leading-tight sm:text-2xl">
                  {title}
                </h3>

                <p className="mt-1.5 line-clamp-2 text-[10px] leading-5 text-white/85 sm:mt-2 sm:text-sm">
                  {description}
                </p>

                <p className="mt-3 text-[9px] font-extrabold tracking-[0.13em] sm:mt-5 sm:text-xs sm:tracking-[0.15em]">
                  SHOP NOW →
                </p>

                <span className="mt-3 block h-[3px] w-8 bg-rose-500 transition-all duration-300 group-hover:w-16 sm:mt-4 sm:w-10 sm:group-hover:w-20" />
              </div>
            </button>
          );
        })}
      </div>

      {/* CAROUSEL INDICATORS */}
      {totalCards > 4 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {cards.map((card, index) => (
            <button
              key={card.category || card.title || index}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show category set ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                activeIndex === index
                  ? "w-8 bg-rose-600"
                  : "w-2 bg-gray-300 hover:bg-rose-300 dark:bg-gray-700"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
