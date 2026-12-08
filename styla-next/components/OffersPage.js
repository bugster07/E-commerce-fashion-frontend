
"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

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
  },
];

export default function OffersPage() {
  const [copied, setCopied] = useState("");

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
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
              <span className="text-[#FF3F6C]">Bigger Savings.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#696B79] md:text-base">
              Discover amazing fashion deals and exclusive discounts.
              Your favourite styles are now even more affordable.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex rounded-md bg-[#FF3F6C] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#e8325e]"
            >
              SHOP NOW →
            </Link>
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
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-10">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
            Handpicked for you
          </p>
          <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">
            Exclusive Offers
          </h2>
          <p className="mt-2 text-sm text-[#696B79]">
            Grab your favourite deals before they are gone.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className={`${offer.color} rounded-2xl border border-gray-100 p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg`}
            >
              <span className={`text-3xl font-black ${offer.accent}`}>
                {offer.discount}
              </span>

              <h3 className="mt-4 text-lg font-extrabold text-[#282C3F]">
                {offer.title}
              </h3>

              <p className="mt-2 min-h-12 text-sm leading-6 text-[#696B79]">
                {offer.subtitle}
              </p>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-gray-500">
                {offer.category}
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-dashed border-gray-300 bg-white p-3">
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
            </article>
          ))}
        </div>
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
        <h2 className="text-lg font-extrabold">Terms & Conditions</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[#696B79]">
          <li>Offers and coupon codes shown are promotional demo content.</li>
          <li>Only one coupon code can be applied per order.</li>
          <li>Offers may be subject to minimum purchase requirements.</li>
          <li>Discount availability and validity must be confirmed before launch.</li>
        </ul>
      </section>

      <Footer />
    </main>
  );
}
