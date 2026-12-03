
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

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setActive((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const slide = slides[active];

  return (
    <section className="mx-auto mt-5 max-w-[1440px] px-3 sm:px-5 lg:px-8">
      <div className="group relative isolate min-h-[440px] overflow-hidden rounded-2xl bg-stone-900 shadow-sm sm:min-h-[500px] lg:min-h-[570px]">

        {/* Background Images */}
        {slides.map((item, index) => (
          <div
            key={item.category}
            className={`absolute inset-0 -z-20 transition-opacity duration-700 ${
              active === index ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage: `url("${item.image}")`,
              backgroundSize: "cover",
              backgroundPosition: item.position,
            }}
          />
        ))}

        {/* Dark Overlay */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />

        {/* Hero Content */}
        <div className="flex min-h-[440px] items-center px-7 py-14 sm:min-h-[500px] sm:px-12 lg:min-h-[570px] lg:px-20">
          <div
            key={active}
            className="max-w-2xl animate-[heroFade_.55s_ease-out] text-white"
          >
            <p className="mb-5 text-[10px] font-bold tracking-[0.28em] text-white/85 sm:text-xs">
              {slide.tag}
            </p>

            <p className="mb-4 inline-flex rounded-full border border-white/40 bg-white/10 px-4 py-2 text-[10px] font-bold tracking-[0.2em] backdrop-blur-sm sm:text-xs">
              {slide.offer}
            </p>

            <h1 className="whitespace-pre-line text-4xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
              {slide.title}
            </h1>

            <p className="mt-5 max-w-md text-sm leading-6 text-white/85 sm:text-base">
              {slide.description}
            </p>

            <button
              onClick={() => onShop?.(slide.category)}
              className="mt-8 inline-flex items-center gap-4 rounded-sm bg-white px-6 py-4 text-[11px] font-extrabold tracking-[0.16em] text-gray-900 transition hover:bg-rose-600 hover:text-white sm:px-8"
            >
              {slide.button}
              <span className="text-base">→</span>
            </button>
          </div>
        </div>

        {/* Previous Button */}
        <button
          onClick={prevSlide}
          aria-label="Previous banner"
          className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-xl text-gray-900 shadow transition hover:bg-white sm:left-5 sm:opacity-0 sm:group-hover:opacity-100"
        >
          ‹
        </button>

        {/* Next Button */}
        <button
          onClick={nextSlide}
          aria-label="Next banner"
          className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-xl text-gray-900 shadow transition hover:bg-white sm:right-5 sm:opacity-0 sm:group-hover:opacity-100"
        >
          ›
        </button>

        {/* Slider Indicators */}
        <div className="absolute bottom-5 left-7 flex items-center gap-2 sm:left-12 lg:left-20">
          {slides.map((item, index) => (
            <button
              key={item.category}
              onClick={() => setActive(index)}
              aria-label={`Show banner ${index + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                active === index
                  ? "w-9 bg-white"
                  : "w-4 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>

        {/* Slide Counter */}
        <span className="absolute bottom-5 right-7 text-[10px] font-semibold tracking-[0.18em] text-white/80 sm:right-12">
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
