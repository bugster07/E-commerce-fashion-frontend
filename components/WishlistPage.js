
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRODUCTS } from "../lib/data";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function WishlistPage() {
  const router = useRouter();

  const [wishlist, setWishlist] = useState([]);
  const [bag, setBag] = useState({});
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [message, setMessage] = useState("");

  // LOAD SAVED DATA AND THEME
  useEffect(() => {
    try {
      const savedWishlist = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const savedTheme = localStorage.getItem("styla_dark");

      setWishlist(
        Array.isArray(savedWishlist) ? savedWishlist : []
      );

      setBag(
        savedBag &&
          typeof savedBag === "object" &&
          !Array.isArray(savedBag)
          ? savedBag
          : {}
      );

      setIsDark(savedTheme === "true" || savedTheme === "1");
    } catch (error) {
      console.error("Unable to load wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // APPLY GLOBAL THEME
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // SAVED PRODUCTS
  const savedProducts = useMemo(
    () =>
      PRODUCTS.filter((product) =>
        wishlist.includes(product.id)
      ),
    [wishlist]
  );

  // BAG COUNT
  const bagCount = Object.values(bag).reduce(
    (total, quantity) => total + Number(quantity || 0),
    0
  );

  // TOAST MESSAGE
  const showMessage = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2200);
  };

  // REMOVE PRODUCT
  const removeFromWishlist = (id) => {
    const updated = wishlist.filter((item) => item !== id);

    setWishlist(updated);
    localStorage.setItem("styla_wish", JSON.stringify(updated));

    showMessage("Product removed from wishlist");
  };

  // CLEAR WISHLIST
  const clearWishlist = () => {
    setWishlist([]);
    localStorage.setItem("styla_wish", JSON.stringify([]));
    showMessage("Wishlist cleared");
  };

  // ADD TO BAG
  const addToBag = (product) => {
    const updatedBag = {
      ...bag,
      [product.id]: Number(bag[product.id] || 0) + 1,
    };

    setBag(updatedBag);
    localStorage.setItem("styla_bag", JSON.stringify(updatedBag));

    showMessage(`${product.name} added to bag`);
  };

  // THEME TOGGLE
  const toggleTheme = () => {
    const updatedTheme = !isDark;

    setIsDark(updatedTheme);
    localStorage.setItem("styla_dark", String(updatedTheme));
  };

  // CATEGORY NAVIGATION
  const handleCategorySelect = (category) => {
    router.push(
      category && category !== "All"
        ? `/?category=${encodeURIComponent(category)}`
        : "/"
    );
  };

  // LOADING
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] dark:bg-[#1E293B]">
        <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
          Loading your wishlist...
        </p>
      </main>
    );
  }

  return (
    <div>
      <main className="min-h-screen bg-[#F5F5F5] text-[#282C3F] transition-colors duration-300 dark:bg-[#1E293B] dark:text-white">

        {/* NAVBAR */}
        <Navbar
          cat="All"
          setCat={handleCategorySelect}
          q=""
          setQ={() => {}}
          wishCount={wishlist.length}
          bagCount={bagCount}
          onBagClick={() => router.push("/cart")}
          onThemeToggle={toggleTheme}
          isDark={isDark}
        />

        <section className="mx-auto min-h-[65vh] max-w-[1500px] px-4 pb-8 pt-[100px] sm:px-8 lg:px-12">

          {/* HEADER */}
          <div className="mb-7">
            <Link
              href="/"
              className="mb-6 inline-block text-sm font-semibold text-gray-500 transition hover:text-rose-600 dark:text-gray-400"
            >
              ← Continue Shopping
            </Link>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
                  YOUR PERSONAL COLLECTION
                </p>

                <h1 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
                  My Wishlist
                </h1>

                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                  All the styles you've saved, in one place.
                </p>
              </div>

              <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-rose-600">
                {savedProducts.length} Items
              </span>
            </div>
          </div>

          {/* TOAST MESSAGE */}
          {message && (
            <div
              role="status"
              className="fixed right-5 top-24 z-[100] rounded-lg bg-[#282C3F] px-5 py-3 text-sm font-semibold text-white shadow-xl"
            >
              {message}
            </div>
          )}

          {/* EMPTY STATE */}
          {savedProducts.length === 0 ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-gray-100 bg-white px-5 text-center transition-colors dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-rose-50 text-5xl text-rose-600">
                ♡
              </div>

              <h2 className="text-xl font-black text-[#282C3F] dark:text-white">
                Your wishlist is empty!
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
                Looks like you haven't saved anything yet.
                Explore our collection and add your favourite styles here.
              </p>

              <Link
                href="/"
                className="mt-7 rounded-lg bg-[#282C3F] px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-rose-600"
              >
                EXPLORE PRODUCTS
              </Link>
            </div>
          ) : (
            <>
              {/* WISHLIST ACTIONS */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                  {savedProducts.length} saved product
                  {savedProducts.length !== 1 ? "s" : ""}
                </p>

                <button
                  type="button"
                  onClick={clearWishlist}
                  className="text-xs font-extrabold tracking-wider text-rose-600 transition hover:text-rose-700"
                >
                  REMOVE ALL
                </button>
              </div>

              {/* PRODUCT GRID */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {savedProducts.map((product) => {
                  const discount =
                    product.mrp > product.price
                      ? Math.round(
                          (1 - product.price / product.mrp) * 100
                        )
                      : 0;

                  return (
                    <article
                      key={product.id}
                      className="group relative z-0 transform-gpu overflow-hidden rounded-xl border border-gray-100 bg-white transition-all duration-300 ease-out hover:z-10 hover:scale-[1.03] hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 motion-reduce:hover:scale-100"
                    >
                      {/* PRODUCT IMAGE */}
                      <div className="relative">
                        <Link
                          href={`/product/${product.id}`}
                          aria-label={`View ${product.name} details`}
                          className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br sm:h-60 ${
                            product.g || "from-gray-100 to-gray-300"
                          }`}
                        >
                          <span className="text-6xl">
                            {product.e || "👕"}
                          </span>

                          {product.image && (
                            <img
                              src={product.image}
                              alt={product.name}
                              loading="lazy"
                              className="absolute inset-0 h-full w-full object-cover"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                        </Link>

                        {/* DISCOUNT */}
                        {discount > 0 && (
                          <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded bg-rose-600 px-2 py-1 text-[10px] font-extrabold text-white">
                            {discount}% OFF
                          </span>
                        )}

                        {/* WISHLIST BUTTON */}
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-base shadow-sm transition hover:scale-110"
                        >
                          ❤️
                        </button>
                      </div>

                      {/* PRODUCT DETAILS */}
                      <div className="p-3">
                        <Link
                          href={`/product/${product.id}`}
                          className="block"
                        >
                          <h3 className="truncate text-sm font-extrabold text-[#282C3F] transition hover:text-rose-600 dark:text-white">
                            {product.brand}
                          </h3>

                          <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                            {product.name}
                          </p>

                          {/* PRICE */}
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                              ₹{Number(product.price).toLocaleString("en-IN")}
                            </span>

                            {product.mrp > product.price && (
                              <s className="text-[10px] text-gray-400">
                                ₹{Number(product.mrp).toLocaleString("en-IN")}
                              </s>
                            )}
                          </div>

                          {discount > 0 && (
                            <p className="mt-1 text-[10px] font-bold text-rose-600">
                              You save ₹
                              {Number(
                                product.mrp - product.price
                              ).toLocaleString("en-IN")}
                            </p>
                          )}
                        </Link>

                        {/* VIEW PRODUCT */}
                        <Link
                          href={`/product/${product.id}`}
                          className="mt-3 block text-center text-[10px] font-extrabold tracking-wider text-rose-600 hover:underline"
                        >
                          VIEW PRODUCT
                        </Link>

                        {/* ADD TO BAG */}
                        <button
                          type="button"
                          onClick={() => addToBag(product)}
                          className="mt-3 w-full rounded-md bg-[#282C3F] py-2.5 text-[10px] font-extrabold tracking-wider text-white transition hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 sm:text-xs"
                        >
                          ADD TO BAG
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* GO TO BAG */}
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => router.push("/cart")}
                  className="rounded-xl border border-rose-600 bg-white px-7 py-3 text-sm font-extrabold text-rose-600 transition hover:bg-rose-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800"
                >
                  GO TO SHOPPING BAG ({bagCount})
                </button>
              </div>
            </>
          )}
        </section>

        <Footer />
      </main>
    </div>
  );
}
