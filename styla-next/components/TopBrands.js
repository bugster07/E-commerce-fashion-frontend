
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
      className="group relative flex h-[125px] w-[180px] flex-none flex-col items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white px-4 py-4 transition-all duration-300 hover:border-rose-300 hover:shadow-lg sm:h-[140px] sm:w-[210px] lg:w-[250px] dark:border-gray-800 dark:bg-white"
    >
      <div className="flex h-16 w-full items-center justify-center">
        <img
          src={brand.logo}
          alt={`${brand.name} logo`}
          loading="lazy"
          className="max-h-12 max-w-[140px] object-contain transition-transform duration-300 group-hover:scale-110 sm:max-w-[160px]"
          onError={(event) => {
            event.currentTarget.style.display = "none";
            event.currentTarget.nextElementSibling?.classList.remove("hidden");
          }}
        />

        <span className="hidden text-xl font-black text-gray-900">
          {brand.name}
        </span>
      </div>

      <span className="mt-3 text-[9px] font-extrabold tracking-[0.2em] text-rose-600">
        EXPLORE COLLECTION
      </span>

      <span className="absolute bottom-0 left-0 h-[3px] w-0 bg-rose-600 transition-all duration-300 group-hover:w-full" />
    </button>
  );
}

export default function TopBrands({ onSelect }) {
  // Duplicate brands for seamless infinite scrolling
  const marqueeBrands = [...BRANDS, ...BRANDS];

  return (
    <section className="mx-auto max-w-[1500px] overflow-hidden py-12">

      {/* SECTION HEADER */}
      <div className="mb-7 px-4 lg:px-8">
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

      {/* INFINITE MARQUEE */}
      <div className="relative overflow-hidden">

        {/* LEFT FADE */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-8 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-950 sm:w-12" />

        {/* RIGHT FADE */}
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-8 bg-gradient-to-l from-gray-50 to-transparent dark:from-gray-950 sm:w-12" />

        <div className="brand-marquee flex w-max gap-3 px-2 sm:gap-4">

          {marqueeBrands.map((brand, index) => (
            <BrandCard
              key={`${brand.name}-${index}`}
              brand={brand}
              onSelect={onSelect}
            />
          ))}

        </div>
      </div>

      {/* MARQUEE ANIMATION */}
      <style jsx>{`
        .brand-marquee {
          animation: brand-scroll 28s linear infinite;
          will-change: transform;
        }

        .brand-marquee:hover {
          animation-play-state: paused;
        }

        @keyframes brand-scroll {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(calc(-50% - 8px));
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
