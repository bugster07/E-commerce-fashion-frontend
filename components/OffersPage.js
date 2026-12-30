
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useCatalog } from "../lib/catalog";

const offers = [
  {
    id: 1,
    title: "FLAT 50% OFF",
    subtitle: "Refresh your wardrobe with amazing styles.",
    code: "STYLA50",
    category: "All Fashion",
    color: "bg-rose-50",
    accent: "text-rose-600",
    discount: "50%",
    type: "percentage",
    value: 50,
    filter: "All",
  },
  {
    id: 2,
    title: "EXTRA 30% OFF",
    subtitle: "Upgrade your everyday fashion collection.",
    code: "STYLE30",
    category: "Women",
    color: "bg-orange-50",
    accent: "text-orange-600",
    discount: "30%",
    type: "percentage",
    value: 30,
    filter: "Women",
  },
  {
    id: 3,
    title: "FLAT ₹500 OFF",
    subtitle: "Get more value on your next purchase.",
    code: "SAVE500",
    category: "Men",
    color: "bg-blue-50",
    accent: "text-blue-600",
    discount: "₹500",
    type: "flat",
    value: 500,
    filter: "Men",
  },
  {
    id: 4,
    title: "BUY MORE SAVE MORE",
    subtitle: "Enjoy exciting savings on selected styles.",
    code: "MORE20",
    category: "Accessories",
    color: "bg-purple-50",
    accent: "text-purple-600",
    discount: "20%",
    type: "percentage",
    value: 20,
    filter: "Accessories",
  },
];

const inr = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN")}`;
function ProductImage({ product }) {
  const imageSrc = product.image;

  return (
    <div
      className={`group relative aspect-[3/4] overflow-hidden rounded-t-xl bg-gradient-to-br ${
        product.g || "from-gray-100 to-gray-200"
      }`}
    >
      <div className="absolute inset-0 flex items-center justify-center text-6xl">
        {product.e || "🛍️"}
      </div>

      {imageSrc && (
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 z-10 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

function getDiscountedPrice(product, offer) {
  const price = Number(product.price) || 0;

  if (offer.type === "flat") {
    return Math.max(0, price - offer.value);
  }

  return Math.max(
    0,
    Math.round(price - (price * offer.value) / 100)
  );
}

export default function OffersPage() {
  const { products } = useCatalog();
  const [copied, setCopied] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(offers[0]);

  const eligibleProducts = useMemo(() => {
    if (!selectedOffer) return [];

    if (selectedOffer.filter === "All") {
      return products;
    }

    return products.filter(
      (product) => product.cat === selectedOffer.filter
    );
  }, [selectedOffer, products]);

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  };

  const selectOffer = (offer) => {
    setSelectedOffer(offer);

    setTimeout(() => {
      document
        .getElementById("offer-products")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  return (
    <main className="min-h-screen bg-white text-[#282C3F]">
      <Navbar
        cat="All"
        setCat={() => {}}
        q=""
        setQ={() => {}}
        wishCount={0}
        bagCount={0}
        onBagClick={() => (window.location.href = "/cart")}
        isDark={false}
        onThemeToggle={() => {}}
      />

      {/* Hero */}
      <section className="bg-gradient-to-r from-rose-100 via-pink-50 to-orange-50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 py-16 text-center md:flex-row md:px-10 md:text-left">
          <div>
            <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
              Styla Special Offers
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight md:text-6xl">
              Big Style.
              <br />
              <span className="text-[#FF3F6C]">
                Bigger Savings.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#696B79] md:text-base">
              Discover amazing fashion deals and exclusive discounts.
              Your favourite styles are now even more affordable.
            </p>

            <button
              onClick={() =>
                document
                  .getElementById("exclusive-offers")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="mt-7 rounded-md bg-[#FF3F6C] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#e8325e]"
            >
              EXPLORE OFFERS →
            </button>
          </div>

          <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#696B79]">
              Fashion Sale
            </p>

            <p className="mt-3 text-7xl font-black text-[#FF3F6C]">
              50%
            </p>

            <p className="mt-2 text-xl font-bold">OFF</p>

            <div className="mt-5 border-t border-dashed border-gray-300 pt-4">
              <p className="text-xs text-[#696B79]">
                LIMITED-TIME PROMOTIONAL OFFERS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Offers */}
      <section
        id="exclusive-offers"
        className="mx-auto max-w-7xl px-5 py-14 md:px-10"
      >
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
            Handpicked for you
          </p>

          <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">
            Exclusive Offers
          </h2>

          <p className="mt-2 text-sm text-[#696B79]">
            Select an offer to explore products with special discounts.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {offers.map((offer) => {
            const isSelected = selectedOffer.code === offer.code;

            return (
              <article
                key={offer.id}
                onClick={() => selectOffer(offer)}
                className={`cursor-pointer rounded-2xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  offer.color
                } ${
                  isSelected
                    ? "border-[#FF3F6C] ring-2 ring-[#FF3F6C]/20"
                    : "border-gray-100"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className={`text-3xl font-black ${offer.accent}`}>
                    {offer.discount}
                  </span>

                  {isSelected && (
                    <span className="rounded-full bg-[#FF3F6C] px-2 py-1 text-[10px] font-bold text-white">
                      SELECTED
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-[#282C3F]">
                  {offer.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-[#696B79]">
                  {offer.subtitle}
                </p>

                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  {offer.category}
                </p>

                <div
                  className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-dashed border-gray-300 bg-white p-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-sm font-extrabold tracking-wider">
                    {offer.code}
                  </span>

                  <button
                    onClick={() => copyCode(offer.code)}
                    className="text-xs font-bold text-[#FF3F6C] hover:underline"
                  >
                    {copied === offer.code ? "COPIED!" : "COPY"}
                  </button>
                </div>

                <p className="mt-4 text-xs font-bold text-[#FF3F6C]">
                  VIEW PRODUCTS →
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Discounted Products */}
      <section
        id="offer-products"
        className="scroll-mt-24 mx-auto max-w-7xl px-5 pb-16 md:px-10"
      >
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
              Specially selected for you
            </p>

            <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">
              Products on {selectedOffer.title}
            </h2>

            <p className="mt-2 text-sm text-[#696B79]">
              Use code{" "}
              <span className="font-bold text-[#FF3F6C]">
                {selectedOffer.code}
              </span>{" "}
              to get your discount.
            </p>
          </div>

          <span className="text-sm font-semibold text-gray-500">
            {eligibleProducts.length} Products
          </span>
        </div>

        {eligibleProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {eligibleProducts.map((product) => {
              const discountedPrice = getDiscountedPrice(
                product,
                selectedOffer
              );

              return (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <ProductImage product={product} />

                  <div className="p-3 sm:p-4">
                    <p className="truncate text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      {product.brand}
                    </p>

                    <h3 className="mt-1 truncate text-sm font-semibold text-[#282C3F]">
                      {product.name}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-[#282C3F]">
                        {inr(discountedPrice)}
                      </span>

                      <span className="text-xs text-gray-400 line-through">
                        {inr(product.price)}
                      </span>
                    </div>

                    <p className="mt-2 inline-block rounded bg-rose-50 px-2 py-1 text-[10px] font-bold text-[#FF3F6C]">
                      {selectedOffer.type === "flat"
                        ? `${inr(Math.min(selectedOffer.value, product.price))} OFF`
                        : `${selectedOffer.value}% EXTRA OFF`}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-gray-50 px-5 py-12 text-center">
            <p className="text-4xl">🛍️</p>
            <h3 className="mt-3 font-bold">
              No products available for this offer
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try selecting another offer.
            </p>
          </div>
        )}
      </section>

      {/* Shopping CTA */}
      <section className="mx-5 mb-14 rounded-2xl bg-[#282C3F] px-6 py-12 text-center text-white md:mx-auto md:max-w-7xl">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          Your Next Favourite Look Awaits!
        </h2>

        <p className="mt-3 text-sm text-gray-300">
          Explore the latest fashion collections at Styla.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-block rounded-md bg-[#FF3F6C] px-8 py-3 text-sm font-bold text-white hover:bg-[#e8325e]"
        >
          EXPLORE COLLECTION
        </Link>
      </section>

      {/* Terms */}
      <section className="mx-auto max-w-7xl px-5 pb-14 md:px-10">
        <h2 className="text-lg font-extrabold">
          Terms & Conditions
        </h2>

        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[#696B79]">
          <li>Only products eligible for the selected offer are displayed.</li>
          <li>Only one coupon code can be applied per order.</li>
          <li>Discounts are calculated on the product selling price.</li>
          <li>Flat discounts cannot reduce a product price below zero.</li>
          <li>Offers are promotional demo content.</li>
        </ul>
      </section>

      <Footer />
    </main>
  );
}
