
"use client";

import { SITE_CONFIG } from "../lib/siteConfig";

export default function BestOfFashion({ onSelect }) {
  const categories = SITE_CONFIG.categoryCards || [];

  const handleExplore = (categoryName) => {
    onSelect?.(categoryName);

    // Scroll to the product listing
    setTimeout(() => {
      document.getElementById("products")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-12 lg:px-8">
      {/* Heading */}
      <div className="mb-8">
        <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
          CURATED FOR YOU
        </p>

        <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
          Best of Fashion
        </h2>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Find your perfect look from our handpicked collections.
        </p>
      </div>

      {/* Fashion Collection Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.slice(0, 3).map((category, index) => (
          <button
            key={category.name}
            type="button"
            onClick={() => handleExplore(category.name)}
            className="group relative h-[260px] overflow-hidden rounded-xl bg-gray-200 text-left sm:h-[320px] lg:h-[360px]"
          >
            <img
              src={category.image}
              alt={category.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

            <div className="absolute bottom-0 left-0 p-6 text-white">
              <span className="text-[10px] font-bold tracking-[0.25em] text-white/80">
                COLLECTION 0{index + 1}
              </span>

              <h3 className="mt-2 text-2xl font-black sm:text-3xl">
                {category.name}
              </h3>

              <p className="mt-2 text-xs text-white/85">
                {category.subtitle}
              </p>

              <span className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold tracking-wider">
                EXPLORE NOW

                <span className="transition-transform group-hover:translate-x-2">
                  →
                </span>
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
