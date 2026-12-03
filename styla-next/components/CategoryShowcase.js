
"use client";

import { SITE_CONFIG } from "../lib/siteConfig";

export default function CategoryShowcase({ onSelect }) {
  const categories = SITE_CONFIG.categoryCards || [];

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-12 sm:py-14 lg:px-8">

      {/* Section Heading */}
      <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
            EXPLORE YOUR STYLE
          </p>

          <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
            {SITE_CONFIG.sections.categories.title}
          </h2>

          <p className="mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400">
            {SITE_CONFIG.sections.categories.subtitle}
          </p>
        </div>

        <span className="hidden text-xs font-bold tracking-wider text-gray-400 sm:block">
          DISCOVER MORE →
        </span>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">

        {categories.map((category, index) => (
          <button
            key={category.name}
            type="button"
            onClick={() => onSelect?.(category.name)}
            className="group relative h-[230px] overflow-hidden rounded-xl bg-gray-100 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:h-[300px] lg:h-[340px]"
          >

            {/* Category Image */}
            <img
              src={category.image}
              alt={`${category.name} fashion collection`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent transition-opacity duration-300 group-hover:from-black/90" />

            {/* Top Number */}
            <span className="absolute right-3 top-3 text-[10px] font-bold tracking-widest text-white/80">
              0{index + 1}
            </span>

            {/* Category Content */}
            <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-5">

              <h3 className="text-lg font-black tracking-tight sm:text-2xl">
                {category.name}
              </h3>

              <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-white/85 sm:text-xs">
                {category.subtitle}
              </p>

              <div className="mt-3 flex items-center gap-2 text-[10px] font-extrabold tracking-[0.15em] sm:mt-4 sm:text-xs">
                <span>SHOP NOW</span>

                <span className="transition-transform duration-300 group-hover:translate-x-2">
                  →
                </span>
              </div>

              {/* Bottom Accent */}
              <div className="mt-3 h-[2px] w-8 rounded-full bg-rose-500 transition-all duration-300 group-hover:w-14" />

            </div>
          </button>
        ))}

      </div>
    </section>
  );
}
