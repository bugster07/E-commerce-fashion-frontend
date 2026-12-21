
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
        Array.isArray(savedWishlist)
          ? savedWishlist
          : []
      );

      setBag(
        savedBag &&
          typeof savedBag === "object" &&
          !Array.isArray(savedBag)
          ? savedBag
          : {}
      );

      setIsDark(savedTheme === "true");
    } catch (error) {
      console.error("Unable to load wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const savedProducts = useMemo(
    () =>
      PRODUCTS.filter((product) =>
        wishlist.includes(product.id)
      ),
    [wishlist]
  );

  const bagCount = Object.values(bag).reduce(
    (total, quantity) => total + Number(quantity || 0),
    0
  );

  const showMessage = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2200);
  };

  // REMOVE ONE PRODUCT
  const removeFromWishlist = (id) => {
    const updated = wishlist.filter((item) => item !== id);

    setWishlist(updated);
    localStorage.setItem("styla_wish", JSON.stringify(updated));

    showMessage("Product removed from wishlist");
  };

  // REMOVE ALL PRODUCTS
  const clearWishlist = () => {
    setWishlist([]);
    localStorage.setItem("styla_wish", JSON.stringify([]));
    showMessage("Wishlist cleared");
  };

  // ADD PRODUCT TO BAG
  const addToBag = (product) => {
    const updatedBag = {
      ...bag,
      [product.id]: Number(bag[product.id] || 0) + 1,
    };

    setBag(updatedBag);
    localStorage.setItem("styla_bag", JSON.stringify(updatedBag));

    showMessage(`${product.name} added to bag`);
  };

  // DARK MODE
  const toggleTheme = () => {
    const updatedTheme = !isDark;

    setIsDark(updatedTheme);
    localStorage.setItem("styla_dark", String(updatedTheme));
  };

  const handleCategorySelect = (category) => {
    router.push(
      category && category !== "All"
        ? `/?category=${encodeURIComponent(category)}`
        : "/"
    );
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-sm font-semibold text-gray-500">
          Loading your wishlist...
        </p>
      </main>
    );
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <main className="min-h-screen bg-gray-50 text-[#282C3F] transition-colors dark:bg-gray-950 dark:text-white">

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

        <section className="mx-auto min-h-[65vh] max-w-[1500px] px-4 py-8 sm:px-8 lg:px-12">

          {/* HEADER */}
          <div className="mb-8">
            <Link
              href="/"
              className="mb-6 inline-block text-sm font-semibold text-gray-500 transition hover:text-[#FF3F6C]"
            >
              ← Continue Shopping
            </Link>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-extrabold tracking-[0.25em] text-[#FF3F6C]">
                  YOUR PERSONAL COLLECTION
                </p>

                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                  My Wishlist
                </h1>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  All the styles you've saved, in one place.
                </p>
              </div>

              <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-[#FF3F6C] dark:bg-rose-950">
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
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 text-center dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-rose-50 text-5xl text-[#FF3F6C] dark:bg-rose-950">
                ♡
              </div>

              <h2 className="text-xl font-black">
                Your wishlist is empty!
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
                Looks like you haven't saved anything yet.
                Explore our collection and add your favourite styles here.
              </p>

              <Link
                href="/"
                className="mt-7 rounded-xl bg-[#FF3F6C] px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#ed315d]"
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
                  className="text-xs font-extrabold tracking-wider text-[#FF3F6C] transition hover:text-[#ed315d]"
                >
                  REMOVE ALL
                </button>
              </div>

              {/* PRODUCT GRID */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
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
                      className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
                    >
                      {/* PRODUCT IMAGE */}
                      <Link
                        href={`/product/${product.id}`}
                        className={`relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-gradient-to-br ${
                          product.g || "from-gray-100 to-gray-200"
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
                            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        )}

                        {discount > 0 && (
                          <span className="absolute bottom-3 left-3 rounded bg-rose-600 px-2 py-1 text-[10px] font-extrabold text-white">
                            {discount}% OFF
                          </span>
                        )}
                      </Link>

                      {/* REMOVE BUTTON */}
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="absolute"
                        style={{ display: "none" }}
                      />

                      <div className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-gray-400">
                              {product.brand}
                            </p>

                            <Link href={`/product/${product.id}`}>
                              <h3 className="mt-1 truncate text-sm font-bold hover:text-[#FF3F6C]">
                                {product.name}
                              </h3>
                            </Link>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromWishlist(product.id)}
                            aria-label={`Remove ${product.name} from wishlist`}
                            className="shrink-0 text-lg text-[#FF3F6C] transition hover:scale-110"
                          >
                            ♥
                          </button>
                        </div>

                        {/* PRICE */}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </span>

                          {product.mrp > product.price && (
                            <s className="text-xs text-gray-400">
                              ₹{Number(product.mrp).toLocaleString("en-IN")}
                            </s>
                          )}
                        </div>

                        {/* VIEW PRODUCT */}
                        <Link
                          href={`/product/${product.id}`}
                          className="mt-3 block text-center text-[10px] font-extrabold tracking-wider text-[#FF3F6C] hover:underline"
                        >
                          VIEW PRODUCT
                        </Link>

                        {/* ADD TO BAG */}
                        <button
                          type="button"
                          onClick={() => addToBag(product)}
                          className="mt-3 w-full rounded-lg bg-[#FF3F6C] py-3 text-[10px] font-extrabold tracking-wider text-white transition hover:bg-[#ed315d]"
                        >
                          ADD TO BAG
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => router.push("/cart")}
                  className="rounded-xl border border-[#FF3F6C] px-7 py-3 text-sm font-extrabold text-[#FF3F6C] transition hover:bg-rose-50 dark:hover:bg-rose-950"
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
