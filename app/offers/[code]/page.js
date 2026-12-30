"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { useCatalog } from "../../../lib/catalog";
import {
  getCoupon,
  getEligibleProducts,
} from "../../../lib/coupons";

const inr = (value) =>
  "₹" + Number(value).toLocaleString("en-IN");

export default function OfferPage() {
  const { products: catalog } = useCatalog();
  const params = useParams();
  const router = useRouter();

  const code = String(params.code || "").toUpperCase();
  const coupon = getCoupon(code);

  const [added, setAdded] = useState(null);
  const [applied, setApplied] = useState(false);

  const products = useMemo(
    () => getEligibleProducts(catalog, coupon),
    [catalog, coupon]
  );

  useEffect(() => {
    if (!coupon) return;

    setApplied(
      localStorage.getItem("styla_coupon") === coupon.code
    );
  }, [coupon]);

  const getEstimatedPrice = (price) => {
    if (coupon.type === "percent") {
      return Math.round(price * (1 - coupon.value / 100));
    }

    return null;
  };

  const handleApply = () => {
    localStorage.setItem("styla_coupon", coupon.code);
    setApplied(true);
    router.push("/?checkout=1");
  };

  const handleAddToBag = (product) => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      savedBag[product.id] =
        (Number(savedBag[product.id]) || 0) + 1;

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(savedBag)
      );

      localStorage.setItem("styla_coupon", coupon.code);

      setAdded(product.id);

      window.setTimeout(() => {
        router.push("/?checkout=1");
      }, 400);
    } catch (error) {
      console.error("Unable to add product:", error);
    }
  };

  if (!coupon) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-white px-5 text-center dark:bg-gray-950">
        <p className="text-5xl">🎟️</p>

        <h1 className="mt-5 text-2xl font-black text-gray-900 dark:text-white">
          Offer not found
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          This coupon code is not available.
        </p>

        <button
          onClick={() => router.push("/")}
          className="mt-6 rounded-lg bg-rose-600 px-6 py-3 text-sm font-bold text-white"
        >
          Back to Store
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        <button
          onClick={() => router.back()}
          className="mb-7 text-sm font-semibold text-gray-500 transition hover:text-rose-600"
        >
          ← Back
        </button>

        {/* OFFER BANNER */}
        <section className="rounded-2xl bg-gradient-to-r from-rose-600 to-pink-500 p-6 text-white shadow-lg sm:p-10">
          <p className="text-xs font-bold tracking-[0.25em] text-white/80">
            EXCLUSIVE STYLA OFFER
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-5xl">
            {coupon.title}
          </h1>

          <p className="mt-3 text-sm text-white/90 sm:text-base">
            {coupon.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-dashed border-white/70 bg-white/15 px-5 py-3">
              <p className="text-[10px] font-semibold text-white/70">
                COUPON CODE
              </p>

              <p className="text-lg font-extrabold tracking-widest">
                {coupon.code}
              </p>
            </div>

            <button
              onClick={handleApply}
              className="rounded-lg bg-white px-6 py-3 text-sm font-extrabold text-rose-600 transition hover:bg-rose-50"
            >
              {applied ? "COUPON APPLIED ✓" : "APPLY COUPON"}
            </button>
          </div>
        </section>

        {/* PRODUCTS HEADER */}
        <div className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-rose-600">
              HANDPICKED FOR YOU
            </p>

            <h2 className="mt-2 text-2xl font-black text-gray-900 dark:text-white">
              Eligible Products
            </h2>
          </div>

          <p className="text-xs text-gray-500">
            {products.length} products found
          </p>
        </div>

        {/* PRODUCTS GRID */}
        {products.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center dark:bg-gray-900">
            <p className="text-gray-500">
              No products are currently eligible for this offer.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => {
              const finalPrice = getEstimatedPrice(
                Number(product.price)
              );

              return (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-6xl">
                        {product.e}
                      </div>
                    )}

                    <span className="absolute left-2 top-2 rounded bg-rose-600 px-2 py-1 text-[10px] font-bold text-white">
                      {coupon.type === "percent"
                        ? `${coupon.value}% EXTRA OFF`
                        : coupon.type === "buy2get1"
                        ? "BUY 2 GET 1"
                        : "SPECIAL OFFER"}
                    </span>
                  </div>

                  <div className="p-3 sm:p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      {product.brand}
                    </p>

                    <h3 className="mt-1 line-clamp-2 min-h-9 text-xs font-bold text-gray-900 dark:text-white sm:text-sm">
                      {product.name}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                        {inr(finalPrice ?? product.price)}
                      </span>

                      <span className="text-[11px] text-gray-400 line-through">
                        {inr(product.mrp)}
                      </span>
                    </div>

                    {coupon.type === "flat" && (
                      <p className="mt-2 text-[10px] text-gray-500">
                        Extra {inr(coupon.value)} off eligible cart
                      </p>
                    )}

                    {coupon.type === "buy2get1" && (
                      <p className="mt-2 text-[10px] text-gray-500">
                        Add 3 eligible items to get the cheapest one free.
                      </p>
                    )}

                    <button
                      onClick={() => handleAddToBag(product)}
                      className="mt-4 w-full rounded-lg bg-gray-900 py-2.5 text-[10px] font-bold text-white transition hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700 sm:text-xs"
                    >
                      {added === product.id
                        ? "ADDED ✓"
                        : "ADD TO BAG"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center text-[11px] text-gray-400">
          Percentage discounts are estimated on the current selling price.
          Final discount is calculated in your shopping bag.
        </p>
      </div>
    </main>
  );
}