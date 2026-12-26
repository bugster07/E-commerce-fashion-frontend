"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const COUPONS = [
  {
    id: "c1",
    title: "FLAT 50% OFF",
    subtitle: "On selected fashion styles",
    code: "STYLE50",
    tag: "LIMITED OFFER",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900&q=85",
  },
  {
    id: "c2",
    title: "EXTRA 20% OFF",
    subtitle: "On your next purchase",
    code: "EXTRA20",
    tag: "SPECIAL DEAL",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=85",
  },
  {
    id: "c3",
    title: "FLAT ₹300 OFF",
    subtitle: "On orders above ₹1999",
    code: "SAVE300",
    tag: "BEST OFFER",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85",
  },
  {
    id: "c4",
    title: "UP TO 40% OFF",
    subtitle: "On selected collections",
    code: "FASHION40",
    tag: "HOT DEAL",
    image: "https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=900&q=85",
  },
  {
    id: "c5",
    title: "BUY 2 GET 1",
    subtitle: "On selected fashion items",
    code: "BUY2GET1",
    tag: "SPECIAL OFFER",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&q=85",
  },
  {
    id: "c6",
    title: "FLAT ₹500 OFF",
    subtitle: "On orders above ₹2999",
    code: "SAVE500",
    tag: "EXCLUSIVE DEAL",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=85",
  },
];

const VISIBLE_COUNT = 4;

export default function CouponsAndOffers() {
  const router = useRouter();

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % COUPONS.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [paused]);

  const visibleCoupons = Array.from(
    { length: VISIBLE_COUNT },
    (_, index) => COUPONS[(activeIndex + index) % COUPONS.length]
  );

  const handleCopy = async (event, code) => {
    event.stopPropagation();

    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);

      window.setTimeout(() => {
        setCopied((current) => (current === code ? "" : current));
      }, 1800);
    } catch (error) {
      console.error("Unable to copy coupon:", error);
    }
  };

  const handleCouponClick = (code) => {
    router.push(`/offers/${code}`);
  };

  return (
    <section
      id="offers"
      className="mx-auto max-w-[1500px] px-4 py-10 transition-colors duration-300 lg:px-8"
      aria-label="Coupons and offers"
    >
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
          EXCLUSIVE OFFERS FOR YOU
        </p>

        <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
          Coupons & Offers
        </h2>

        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
          Amazing deals. Better prices. More style.
        </p>
      </div>

      <div
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setPaused(false);
          }
        }}
      >
        {visibleCoupons.map((coupon) => (
          <article
            key={coupon.id}
            role="link"
            tabIndex={0}
            aria-label={`View products for ${coupon.code}`}
            onClick={() => handleCouponClick(coupon.code)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleCouponClick(coupon.code);
              }
            }}
            className="group relative flex min-h-[190px] min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-white/10 p-4 text-white shadow-sm transition-all duration-300 ease-out hover:z-10 hover:scale-[1.03] hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-rose-500 md:min-h-[230px] md:rounded-2xl md:p-6"
            style={{
              backgroundImage: `
                linear-gradient(
                  90deg,
                  rgba(10, 15, 30, 0.88) 0%,
                  rgba(10, 15, 30, 0.68) 55%,
                  rgba(10, 15, 30, 0.38) 100%
                ),
                url("${coupon.image}")
              `,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="relative z-10">
              <span className="inline-block rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[9px] font-bold tracking-wider text-white backdrop-blur-sm md:text-[10px]">
                {coupon.tag}
              </span>

              <h3 className="mt-5 text-xl font-extrabold leading-tight text-white md:text-2xl">
                {coupon.title}
              </h3>

              <p className="mt-2 text-[11px] text-white/85 md:text-xs">
                {coupon.subtitle}
              </p>

              <p className="mt-2 text-[9px] font-semibold text-white/70">
                VIEW ELIGIBLE PRODUCTS →
              </p>
            </div>

            <div className="relative z-10 mt-5 flex items-center justify-between gap-2 border-t border-white/25 pt-3">
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-widest text-white/70">
                  Coupon Code
                </p>

                <p className="text-sm font-bold tracking-wider text-white md:text-base">
                  {coupon.code}
                </p>
              </div>

              <button
                type="button"
                onClick={(event) => handleCopy(event, coupon.code)}
                className="shrink-0 rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-gray-900 transition hover:bg-rose-100 md:text-xs"
              >
                {copied === coupon.code ? "COPIED ✓" : "COPY"}
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-2">
        {COUPONS.map((coupon, index) => (
          <button
            key={coupon.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Show offer ${index + 1}`}
            aria-current={activeIndex === index ? "true" : undefined}
            className={`h-2 rounded-full transition-all duration-300 ${
              activeIndex === index
                ? "w-8 bg-rose-600"
                : "w-2 bg-gray-300 dark:bg-gray-700"
            }`}
          />
        ))}
      </div>
    </section>
  );
}