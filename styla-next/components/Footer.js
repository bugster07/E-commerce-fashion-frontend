
"use client";

import { useState } from "react";
import { SITE_CONFIG } from "../lib/siteConfig";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-gray-200 bg-[#FAFAFA] text-[#282C3F] dark:border-gray-800 dark:bg-gray-950 dark:text-white">

      {/* Newsletter */}
      <div className="border-b border-gray-200 px-4 py-12 dark:border-gray-800">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <p className="text-xs font-extrabold tracking-[0.25em] text-rose-600">
              STAY IN THE LOOP
            </p>

            <h2 className="mt-2 text-2xl font-black">
              Get style updates first.
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Subscribe for new arrivals, exclusive offers and fashion updates.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-md gap-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubscribed(false);
              }}
              placeholder="Enter your email address"
              className="min-w-0 flex-1 rounded border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-rose-500 dark:border-gray-700 dark:bg-gray-900"
            />

            <button
              type="submit"
              className="rounded bg-rose-600 px-5 py-3 text-xs font-extrabold tracking-wider text-white transition hover:bg-rose-700"
            >
              JOIN
            </button>
          </form>
        </div>

        {subscribed && (
          <p className="mx-auto mt-3 max-w-[1200px] text-sm font-semibold text-emerald-600">
            Thanks for subscribing!
          </p>
        )}
      </div>

      {/* Main Footer */}
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-10 px-4 py-12 md:grid-cols-4">

        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <h2 className="text-3xl font-black tracking-tight">
            STYLA<span className="text-rose-600">.</span>
          </h2>

          <p className="mt-4 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">
            Your style. Your statement. Discover fashion that makes every day feel special.
          </p>

          <div className="mt-5 flex gap-3">
            {[
              { label: "Instagram", href: SITE_CONFIG.footer?.social?.instagram },
              { label: "Facebook", href: SITE_CONFIG.footer?.social?.facebook },
              { label: "Pinterest", href: SITE_CONFIG.footer?.social?.pinterest },
            ]
              .filter((item) => item.href)
              .map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-gray-300 text-[10px] font-bold transition hover:border-rose-600 hover:bg-rose-600 hover:text-white dark:border-gray-700"
                >
                  {item.label.charAt(0)}
                </a>
              ))}
          </div>
        </div>

        {/* Shopping Links */}
        <div>
          <h3 className="mb-5 text-xs font-extrabold tracking-widest">
            SHOP
          </h3>

          <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
            {["Women", "Men", "Kids", "Footwear", "Accessories"].map(
              (item) => (
                <li key={item}>
                  <a
                    href="#products"
                    className="transition hover:text-rose-600"
                  >
                    {item}
                  </a>
                </li>
              )
            )}
          </ul>
        </div>

        {/* Customer Policies */}
        <div>
          <h3 className="mb-5 text-xs font-extrabold tracking-widest">
            CUSTOMER CARE
          </h3>

          <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
            {[
              "Contact Us",
              "FAQs",
              "Shipping Information",
              "Returns & Exchanges",
              "Privacy Policy",
            ].map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="transition hover:text-rose-600"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* About */}
        <div>
          <h3 className="mb-5 text-xs font-extrabold tracking-widest">
            ABOUT STYLA
          </h3>

          <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
            {[
              "About Us",
              "Our Collections",
              "Careers",
              "Terms & Conditions",
            ].map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="transition hover:text-rose-600"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-200 dark:border-gray-800">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 py-5 text-center text-xs text-gray-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} STYLA. All rights reserved.
          </p>

          <p>
            Made with <span className="text-rose-600">♥</span> for fashion lovers.
          </p>
        </div>
      </div>
    </footer>
  );
}
