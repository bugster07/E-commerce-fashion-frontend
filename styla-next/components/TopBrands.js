
"use client";

const BRANDS = [
  {
    name: "Nike",
    logo: "https://cdn.simpleicons.org/nike/111111",
  },
  {
    name: "Adidas",
    logo: "https://cdn.simpleicons.org/adidas/111111",
  },
  {
    name: "Puma",
    logo: "https://cdn.simpleicons.org/puma/111111",
  },
  {
    name: "Zara",
    logo: "https://cdn.simpleicons.org/zara/111111",
  },
  {
    name: "H&M",
    logo: "https://commons.wikimedia.org/wiki/Special:FilePath/H%26M-Logo.svg",
  },
  {
    name: "Levi's",
    logo: "https://commons.wikimedia.org/wiki/Special:FilePath/Levi%27s_logo_%282011%29.svg",
  },
  {
    name: "Gucci",
    logo: "https://commons.wikimedia.org/wiki/Special:FilePath/Gucci%20Logo.svg",
  },
  {
    name: "Calvin Klein",
    logo: "https://commons.wikimedia.org/wiki/Special:FilePath/Calvin_klein_logo_web23.svg",
  },
];

function BrandCard({ brand, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(brand.name)}
      aria-label={`Explore ${brand.name} collection`}
      className="group relative flex h-[80px] w-[105px] flex-none flex-col items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white px-2 py-2 transition-all duration-300 hover:border-rose-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:h-[110px] sm:w-[145px] sm:rounded-xl sm:px-3 sm:py-3 lg:h-[140px] lg:w-[220px] lg:px-4 lg:py-4 dark:border-gray-800 dark:bg-white"
    >
      {/* BRAND LOGO */}
      <div className="flex h-9 w-full items-center justify-center sm:h-14">
        <img
          src={brand.logo}
          alt={`${brand.name} logo`}
          loading="lazy"
          className="max-h-6 max-w-[70px] object-contain transition-transform duration-300 group-hover:scale-110 sm:max-h-10 sm:max-w-[110px] lg:max-h-12 lg:max-w-[140px]"
          onError={(event) => {
            event.currentTarget.classList.add("hidden");
            event.currentTarget.nextElementSibling?.classList.remove("hidden");
          }}
        />

        {/* FALLBACK BRAND NAME */}
        <span className="hidden text-xs font-black text-gray-900 sm:text-base lg:text-xl">
          {brand.name}
        </span>
      </div>

      {/* EXPLORE TEXT */}
      <span className="mt-1.5 whitespace-nowrap text-[7px] font-extrabold tracking-[0.1em] text-rose-600 sm:mt-2 sm:text-[8px] sm:tracking-[0.15em] lg:mt-3 lg:text-[9px] lg:tracking-[0.2em]">
        EXPLORE COLLECTION
      </span>

      {/* HOVER LINE */}
      <span className="absolute bottom-0 left-0 h-[3px] w-0 bg-rose-600 transition-all duration-300 group-hover:w-full" />
    </button>
  );
}

export default function TopBrands({ onSelect }) {
  return (
    <section className="mx-auto max-w-[1500px] overflow-hidden py-8 sm:py-10 lg:py-12">
      {/* SECTION HEADER */}
      <div className="mb-5 px-4 sm:mb-7 lg:px-8">
        <p className="mb-1 text-[9px] font-extrabold tracking-[0.2em] text-rose-600 sm:mb-2 sm:text-xs sm:tracking-[0.3em]">
          THE BRANDS YOU LOVE
        </p>

        <h2 className="text-xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-2xl lg:text-3xl">
          Top Brands
        </h2>

        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 sm:mt-2 sm:text-sm">
          Explore collections from your favourite fashion brands.
        </p>
      </div>

      {/* INFINITE MARQUEE */}
      <div className="relative overflow-hidden">
        {/* LEFT FADE */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-6 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-950 sm:w-10 lg:w-12" />

        {/* RIGHT FADE */}
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-6 bg-gradient-to-l from-gray-50 to-transparent dark:from-gray-950 sm:w-10 lg:w-12" />

        <div className="brand-marquee flex w-max">
          {/* ORIGINAL BRAND SET */}
          <div className="flex flex-none gap-2 px-2 pr-2 sm:gap-3 sm:pr-3 lg:gap-4 lg:pr-4">
            {BRANDS.map((brand) => (
              <BrandCard
                key={brand.name}
                brand={brand}
                onSelect={onSelect}
              />
            ))}
          </div>

          {/* DUPLICATE SET FOR SEAMLESS LOOP */}
          <div
            className="flex flex-none gap-2 px-2 pr-2 sm:gap-3 sm:pr-3 lg:gap-4 lg:pr-4"
            aria-hidden="true"
          >
            {BRANDS.map((brand) => (
              <BrandCard key={brand.name} brand={brand} />
            ))}
          </div>
        </div>
      </div>

      {/* MARQUEE ANIMATION */}
      <style jsx>{`
        .brand-marquee {
          animation: brand-scroll 30s linear infinite;
          will-change: transform;
        }

        .brand-marquee:hover,
        .brand-marquee:focus-within {
          animation-play-state: paused;
        }

        @keyframes brand-scroll {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .brand-marquee {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
