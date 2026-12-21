
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PRODUCTS } from "/lib/data";

const COUPONS = [
  {
    id: "c1",
    title: "FLAT 50% OFF",
    subtitle: "On selected fashion styles",
    code: "STYLE50",
    tag: "LIMITED OFFER",
    gradient: "from-pink-500 to-rose-400",
  },
  {
    id: "c2",
    title: "EXTRA 20% OFF",
    subtitle: "On your next purchase",
    code: "EXTRA20",
    tag: "SPECIAL DEAL",
    gradient: "from-violet-500 to-purple-400",
  },
  {
    id: "c3",
    title: "FLAT ₹300 OFF",
    subtitle: "On orders above ₹1999",
    code: "SAVE300",
    tag: "BEST OFFER",
    gradient: "from-orange-500 to-amber-400",
  },
  {
    id: "c4",
    title: "UP TO 40% OFF",
    subtitle: "On selected collections",
    code: "FASHION40",
    tag: "HOT DEAL",
    gradient: "from-blue-500 to-cyan-400",
  },
];

export default function DiscountedItems() {
  const router = useRouter();

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState("");

  const products = useMemo(() => {
    return PRODUCTS
      .filter((p) => {
        const price = Number(p.price);
        const mrp = Number(p.mrp);

        return (
          p.image &&
          Number.isFinite(price) &&
          Number.isFinite(mrp) &&
          price > 0 &&
          mrp > price
        );
      })
      .sort(
        (a, b) =>
          (b.mrp - b.price) / b.mrp -
          (a.mrp - a.price) / a.mrp
      );
  }, []);

  const cards = useMemo(
    () => [
      ...COUPONS.map((item) => ({
        ...item,
        type: "coupon",
      })),
      ...products.map((item) => ({
        ...item,
        type: "product",
      })),
    ],
    [products]
  );

  const visibleCount = 4;

  useEffect(() => {
    if (paused || cards.length <= visibleCount) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % cards.length);
    }, 2000);

    return () => clearInterval(timer);
  }, [paused, cards.length]);

  const visibleCards = Array.from(
    { length: Math.min(visibleCount, cards.length) },
    (_, i) => cards[(activeIndex + i) % cards.length]
  );

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);

      setTimeout(() => {
        setCopied((current) =>
          current === code ? "" : current
        );
      }, 1800);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const discountPercent = (product) =>
    Math.round(
      ((Number(product.mrp) - Number(product.price)) /
        Number(product.mrp)) *
        100
    );

  if (!cards.length) return null;

  return (
    <section className="bg-[#F5F5F5] dark:bg-[#030712] py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-4 md:px-8">

        {/* Heading */}
        <div className="flex items-end justify-between mb-7">
          <div>
            <p className="text-[#FF3F6C] text-[10px] md:text-xs font-bold tracking-[2px] mb-2">
              EXCLUSIVE OFFERS FOR YOU
            </p>

            <h2 className="text-2xl md:text-3xl font-bold text-[#282C3F] dark:text-white">
              Discounted Items
            </h2>

            <p className="text-xs md:text-sm text-[#696B79] dark:text-gray-400 mt-2">
              Amazing deals. Better prices. More style.
            </p>
          </div>

          <button
            onClick={() => router.push("/products")}
            className="text-xs md:text-sm font-semibold text-[#FF3F6C] hover:underline"
          >
            View All →
          </button>
        </div>

        {/* Discount Cards */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {visibleCards.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="min-w-0 transition-transform duration-300 ease-out hover:scale-[1.03]"
            >
              {item.type === "coupon" ? (
                /* Coupon Card */
                <div
                  className={`relative min-h-[190px] md:min-h-[230px] overflow-hidden rounded-xl md:rounded-2xl bg-gradient-to-br ${item.gradient} p-4 md:p-6 text-white flex flex-col justify-between shadow-sm`}
                >
                  <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full border-[22px] border-white/10" />

                  <div className="relative z-10">
                    <span className="inline-block bg-white/20 px-2.5 py-1 rounded-full text-[9px] md:text-[10px] font-bold tracking-wider">
                      {item.tag}
                    </span>

                    <h3 className="text-xl md:text-2xl font-extrabold mt-5 leading-tight">
                      {item.title}
                    </h3>

                    <p className="text-[11px] md:text-xs text-white/90 mt-2">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 mt-5 border-t border-white/25 pt-3">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-white/80">
                        Coupon Code
                      </p>
                      <p className="text-sm md:text-base font-bold tracking-wider">
                        {item.code}
                      </p>
                    </div>

                    <button
                      onClick={() => handleCopy(item.code)}
                      className="shrink-0 bg-white text-gray-900 px-3 py-2 rounded-lg text-[10px] md:text-xs font-bold hover:bg-gray-100 transition"
                    >
                      {copied === item.code ? "COPIED ✓" : "COPY"}
                    </button>
                  </div>
                </div>
              ) : (
                /* Product Card */
                <button
                  onClick={() =>
                    router.push(`/product/${item.id}`)
                  }
                  className="w-full h-full text-left overflow-hidden rounded-xl md:rounded-2xl bg-white dark:bg-[#111827] border border-[#EAEAEA] dark:border-[#1F2937] shadow-sm hover:shadow-lg transition-shadow"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />

                    <span className="absolute top-2 left-2 bg-[#FF3F6C] text-white px-2 py-1 rounded-md text-[9px] md:text-xs font-bold">
                      {discountPercent(item)}% OFF
                    </span>
                  </div>

                  <div className="p-3 md:p-4">
                    <p className="text-[9px] md:text-[10px] text-[#696B79] dark:text-gray-400 uppercase tracking-wider">
                      {item.brand}
                    </p>

                    <h3 className="text-xs md:text-sm font-semibold text-[#282C3F] dark:text-white truncate mt-1">
                      {item.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-sm font-bold text-[#282C3F] dark:text-white">
                        ₹{item.price}
                      </span>

                      <span className="text-[10px] md:text-xs text-gray-400 line-through">
                        ₹{item.mrp}
                      </span>
                    </div>
                  </div>
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Indicators */}
        {cards.length > visibleCount && (
          <div className="flex justify-center items-center gap-2 mt-7">
            {cards.map((item, index) => (
              <button
                key={`${item.type}-${item.id}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to card ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? "w-7 bg-[#FF3F6C]"
                    : "w-1.5 bg-gray-300 dark:bg-gray-600"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
