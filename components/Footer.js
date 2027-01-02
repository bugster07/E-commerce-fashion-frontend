
"use client";

import { Brand } from "./shared/Access";

import { useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "../lib/siteConfig";

const shoppingCategories = [
  "Women",
  "Men",
  "Kids",
  "Footwear",
  "Accessories",
];

const customerLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "FAQs", href: "/faq" },
  { label: "Shipping Information", href: "/shipping" },
  { label: "Returns & Exchanges", href: "/returns" },
  { label: "Privacy Policy", href: "/privacy" },
];

const aboutLinks = [
  { label: "About Us", href: "/about" },
  { label: "Our Collections", href: "/products" },
  { label: "Terms & Conditions", href: "/terms" },
];

export default function Footer({
  onCategorySelect,
  onSubscribe,
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const socialLinks = [
    {
      label: "Instagram",
      href: SITE_CONFIG.footer?.social?.instagram,
      initial: "I",
    },
    {
      label: "Facebook",
      href: SITE_CONFIG.footer?.social?.facebook,
      initial: "F",
    },
    {
      label: "Pinterest",
      href: SITE_CONFIG.footer?.social?.pinterest,
      initial: "P",
    },
  ].filter((item) => item.href);

  const handleSubscribe = async (event) => {
    event.preventDefault();

    if (!email.trim()) return;

    if (!onSubscribe) {
      setMessage(
        "Newsletter subscription will be available soon."
      );
      return;
    }

    try {
      setSubmitting(true);
      await onSubscribe(email.trim());

      setMessage("Thanks for subscribing!");
      setEmail("");
    } catch {
      setMessage(
        "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategory = (category) => {
    onCategorySelect?.(category);

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <footer className="border-t border-gray-200 bg-white text-[#282C3F] transition-colors dark:border-[#1F2937] dark:bg-[#111827] dark:text-white">

      {/* NEWSLETTER */}
      <div className="border-b border-gray-200 px-4 py-12 dark:border-[#1F2937]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-6 md:flex-row">

          <div>
            <p className="text-xs font-extrabold tracking-[0.25em] text-[#FF3F6C]">
              STAY IN THE LOOP
            </p>

            <h2 className="mt-2 text-2xl font-black">
              Get style updates first.
            </h2>

            <p className="mt-2 max-w-lg text-sm text-gray-500 dark:text-gray-400">
              Subscribe for new arrivals, exclusive offers
              and fashion updates.
            </p>
          </div>

          <div className="w-full max-w-md">
            <form
              onSubmit={handleSubscribe}
              className="flex gap-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setMessage("");
                }}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-[#282C3F] outline-none transition placeholder:text-gray-400 focus:border-[#FF3F6C] dark:border-[#374151] dark:bg-[#0B1220] dark:text-white dark:placeholder:text-gray-500"
              />

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#FF3F6C] px-5 py-3 text-xs font-extrabold tracking-wider text-white transition hover:bg-[#e8325e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "JOINING..." : "JOIN"}
              </button>
            </form>

            {message && (
              <p
                role="status"
                className="mt-3 text-xs text-gray-500 dark:text-gray-300"
              >
                {message}
              </p>
            )}
          </div>

        </div>
      </div>

      {/* MAIN FOOTER */}
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-10 px-4 py-12 md:grid-cols-4">

        {/* BRAND */}
        <div className="col-span-2 md:col-span-1">

          <Link
            href="/"
            className="inline-block text-3xl font-black tracking-tight"
          >
            <Brand fallback={<>STYLA<span className="text-[#FF3F6C]">.</span></>} />
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">
            Your style. Your statement. Discover fashion
            that makes every day feel special.
          </p>

          {socialLinks.length > 0 && (
            <div className="mt-5 flex gap-3">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-gray-300 text-xs font-bold transition hover:border-[#FF3F6C] hover:bg-[#FF3F6C] hover:text-white dark:border-gray-700"
                >
                  {item.initial}
                </a>
              ))}
            </div>
          )}

        </div>

        {/* SHOP */}
        <div>
          <h3 className="mb-5 text-xs font-extrabold tracking-widest">
            SHOP
          </h3>

          <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
            {shoppingCategories.map((category) => (
              <li key={category}>
                <button
                  type="button"
                  onClick={() => handleCategory(category)}
                  className="text-left transition hover:text-[#FF3F6C]"
                >
                  {category}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* CUSTOMER CARE */}
        <div>
          <h3 className="mb-5 text-xs font-extrabold tracking-widest">
            CUSTOMER CARE
          </h3>

          <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
            {customerLinks.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="transition hover:text-[#FF3F6C]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ABOUT */}
        <div>
          <h3 className="mb-5 text-xs font-extrabold tracking-widest">
            ABOUT <Brand textOnly fallback="STYLA" />
          </h3>

          <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
            {aboutLinks.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="transition hover:text-[#FF3F6C]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* TRUST INFORMATION */}
      <div className="border-t border-gray-200 dark:border-[#1F2937]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 px-4 py-7 text-center text-xs text-gray-500 dark:text-gray-400 sm:grid-cols-3">

          <div>
            <p className="font-bold text-[#282C3F] dark:text-white">
              Secure Shopping
            </p>
            <p className="mt-1">
              Safe and secure checkout
            </p>
          </div>

          <div>
            <p className="font-bold text-[#282C3F] dark:text-white">
              Easy Returns
            </p>
            <p className="mt-1">
              Hassle-free return experience
            </p>
          </div>

          <div>
            <p className="font-bold text-[#282C3F] dark:text-white">
              Customer Support
            </p>
            <p className="mt-1">
              We're here to help
            </p>
          </div>

        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-gray-200 dark:border-[#1F2937]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 py-5 text-center text-xs text-gray-500 dark:text-gray-400 sm:flex-row">

          <p>
            © {new Date().getFullYear()} <Brand textOnly fallback="STYLA" />.
            All rights reserved.
          </p>

          <p>
            Made with{" "}
            <span className="text-[#FF3F6C]">♥</span>{" "}
            for fashion lovers.
          </p>

        </div>
      </div>

    </footer>
  );
}
