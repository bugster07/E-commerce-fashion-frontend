
"use client";

import { SITE_CONFIG } from "../lib/siteConfig";

export default function BestOfFashion({ onSelect }) {
  // Keep featured collections separate from categoryCards.
  const collections = SITE_CONFIG.featuredCollections || [];

  if (!collections.length) return null;

  const handleExplore = (collection) => {
    const targetCategory =
      collection.filterCategory || collection.category;

    if (targetCategory) {
      onSelect?.(targetCategory);
    }
  };

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-10 sm:py-12 lg:px-8">
      {/* SECTION HEADER */}
      <div className="mb-7 sm:mb-8">
        <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
          CURATED FOR YOU
        </p>

        <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
          Best of Fashion
        </h2>

        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
          Discover handpicked collections and trending styles.
        </p>
      </div>

      {/* FEATURED COLLECTIONS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.slice(0, 3).map((collection, index) => (
          <button
            key={collection.id || collection.name}
            type="button"
            onClick={() => handleExplore(collection)}
            className="group relative h-[260px] overflow-hidden rounded-xl bg-gray-200 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 sm:h-[320px] lg:h-[360px]"
          >
            {/* IMAGE */}
            {collection.image ? (
              <img
                src={collection.image}
                alt={collection.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-gray-300 to-gray-600" />
            )}

            {/* OVERLAY */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

            {/* CONTENT */}
            <div className="absolute bottom-0 left-0 w-full p-5 text-white sm:p-6">
              <span className="text-[10px] font-bold tracking-[0.25em] text-white/80">
                COLLECTION 0{index + 1}
              </span>

              <h3 className="mt-2 text-2xl font-black sm:text-3xl">
                {collection.name}
              </h3>

              <p className="mt-2 text-xs text-white/85">
                {collection.subtitle || "Discover the collection"}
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
