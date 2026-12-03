
"use client";

import { useMemo } from "react";
import { PRODUCTS } from "../lib/data";

export default function TopBrands({ onSelect }) {
  const brands = useMemo(() => {
    return [...new Set(PRODUCTS.map((product) => product.brand))]
      .filter(Boolean)
      .slice(0, 8);
  }, []);

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-12 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
          THE BRANDS YOU LOVE
        </p>

        <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
          Top Brands
        </h2>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Explore collections from your favourite fashion brands.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
        {brands.map((brand, index) => (
          <button
            key={brand}
            type="button"
            onClick={() => onSelect?.(brand)}
            className="group relative flex min-h-[125px] flex-col items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
          >
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-rose-50 text-sm font-black text-rose-600 transition group-hover:bg-rose-600 group-hover:text-white dark:bg-rose-950">
              {brand.charAt(0).toUpperCase()}
            </span>

            <h3 className="text-center text-sm font-extrabold tracking-wide text-[#282C3F] dark:text-white">
              {brand}
            </h3>

            <span className="mt-2 text-[9px] font-bold tracking-[0.2em] text-rose-600">
              EXPLORE COLLECTION
            </span>

            <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-rose-600 transition-all duration-300 group-hover:w-full" />
          </button>
        ))}
      </div>
    </section>
  );
}
