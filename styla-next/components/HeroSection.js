
"use client";

import { useEffect, useState } from "react";

const slides = [
  {
    tag: "THE STYLE EDIT · 2026",
    title: "Your style.\nYour statement.",
    description:
      "Discover the pieces that make every day feel like a runway.",
    offer: "UP TO 60% OFF",
    button: "EXPLORE COLLECTION",
    category: "Women",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2000&q=85",
    position: "center 38%",
  },
  {
    tag: "MEN'S COLLECTION · NEW SEASON",
    title: "Made to\nstand out.",
    description:
      "Discover sharp looks, modern essentials and statement-making menswear.",
    offer: "NEW ARRIVALS",
    button: "SHOP MEN",
    category: "Men",
    image:
      "https://productimage.zegna.com/is/image/zegna/look-A17SS26-F?hei=1200&wid=1800",
    position: "center 35%",
  },
  {
    tag: "STEP INTO STYLE",
    title: "Every step\nmakes a statement.",
    description:
      "Discover sneakers and footwear that complete every look.",
    offer: "STARTING AT ₹999",
    button: "SHOP FOOTWEAR",
    category: "Footwear",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=2000&q=85",
    position: "center 50%",
  },
];

export default function HeroSection({ onShop }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const nextSlide = () => {
    setActive((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (paused) return;

    // Respect reduced-motion preferences.
    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (mediaQuery.matches) return;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [paused]);

  const slide = slides[active];

  return (
    <section className="mx-auto mt-4 max-w-[1440px] px-3 sm:mt-5 sm:px-5 lg:px-8">
      <div
        className="group relative isolate min-h-[420px] overflow-hidden rounded-xl bg-stone-900 shadow-sm sm:min-h-[500px] lg:min-h-[570px] lg:rounded-2xl"
        aria-roledescription="carousel"
        aria-label="Styla featured fashion campaigns"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* BACKGROUND IMAGES */}
        {slides.map((item, index) => (
          <div
            key={item.category}
            aria-hidden="true"
            className={`absolute inset-0 z-0 transition-opacity duration-700 motion-reduce:transition-none ${
              active === index ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage: `url("${item.image}")`,
              backgroundSize: "cover",
              backgroundPosition: item.position,
            }}
          />
        ))}

        {/* IMAGE OVERLAY */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/75 via-black/35 to-black/5" />

        {/* MOBILE OVERLAY */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/30 via-transparent to-black/10 sm:hidden" />

        {/* HERO CONTENT */}
        <div className="relative z-20 flex min-h-[420px] items-center px-6 py-16 sm:min-h-[500px] sm:px-12 lg:min-h-[570px] lg:px-20">
          <div
            key={active}
            className="max-w-2xl animate-[heroFade_.55s_ease-out] text-white motion-reduce:animate-none"
            aria-live="polite"
            aria-atomic="true"
          >
            <p className="mb-4 text-[10px] font-bold tracking-[0.24em] text-white/85 sm:mb-5 sm:text-xs sm:tracking-[0.28em]">
              {slide.tag}
            </p>

            <p className="mb-4 inline-flex rounded-full border border-white/40 bg-white/10 px-4 py-2 text-[9px] font-bold tracking-[0.18em] backdrop-blur-md sm:text-xs">
              {slide.offer}
            </p>

            <h1 className="whitespace-pre-line text-4xl font-black leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
              {slide.title}
            </h1>

            <p className="mt-4 max-w-md text-xs leading-6 text-white/85 sm:mt-5 sm:text-base sm:leading-7">
              {slide.description}
            </p>

            <button
              type="button"
              onClick={() => onShop?.(slide.category)}
              className="mt-7 inline-flex items-center gap-4 rounded-sm bg-white px-6 py-3.5 text-[10px] font-extrabold tracking-[0.15em] text-gray-900 transition hover:bg-rose-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 sm:mt-8 sm:px-8 sm:py-4 sm:text-[11px]"
            >
              {slide.button}
              <span className="text-base" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </div>

        {/* PREVIOUS BUTTON */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous campaign"
          className="absolute left-3 top-1/2 z-30 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl text-gray-900 shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:left-5 sm:h-11 sm:w-11 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          ‹
        </button>

        {/* NEXT BUTTON */}
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next campaign"
          className="absolute right-3 top-1/2 z-30 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl text-gray-900 shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 sm:right-5 sm:h-11 sm:w-11 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          ›
        </button>

        {/* SLIDER INDICATORS */}
        <div className="absolute bottom-5 left-6 z-30 flex items-center gap-2 sm:left-12 lg:left-20">
          {slides.map((item, index) => (
            <button
              key={item.category}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show campaign ${index + 1}`}
              aria-current={active === index ? "true" : undefined}
              className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                active === index
                  ? "w-9 bg-white"
                  : "w-4 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>

        {/* SLIDE COUNTER */}
        <span
          className="absolute bottom-5 right-6 z-30 text-[10px] font-semibold tracking-[0.18em] text-white/85 sm:right-12"
          aria-label={`Campaign ${active + 1} of ${slides.length}`}
        >
          0{active + 1} / 0{slides.length}
        </span>
      </div>

      <style jsx>{`
        @keyframes heroFade {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
