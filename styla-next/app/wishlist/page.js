
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PRODUCTS } from "../../lib/data";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedItems, setAddedItems] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      setWishlist(Array.isArray(saved) ? saved : []);
    } catch (error) {
      console.error("Unable to load wishlist:", error);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const savedProducts = PRODUCTS.filter((product) =>
    wishlist.includes(product.id)
  );

  // REMOVE PRODUCT FROM WISHLIST
  const removeFromWishlist = (id) => {
    const updated = wishlist.filter((item) => item !== id);

    setWishlist(updated);
    localStorage.setItem("styla_wish", JSON.stringify(updated));
  };

  // ADD PRODUCT TO SHOPPING BAG
  const addToBag = (product) => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const updatedBag = {
        ...savedBag,
        [product.id]: (savedBag[product.id] || 0) + 1,
      };

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(updatedBag)
      );

      setAddedItems((current) => [
        ...current.filter((id) => id !== product.id),
        product.id,
      ]);
    } catch (error) {
      console.error("Unable to update shopping bag:", error);
    }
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
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1500px]">

        {/* HEADER */}
        <div className="mb-10">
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

              <h1 className="text-3xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-4xl">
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

        {/* EMPTY STATE */}
        {savedProducts.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 text-center dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-rose-50 text-5xl text-[#FF3F6C] dark:bg-rose-950">
              ♡
            </div>

            <h2 className="text-xl font-black text-[#282C3F] dark:text-white">
              Your wishlist is empty!
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
              Looks like you haven't saved anything yet. Explore our
              collection and add your favourite styles here.
            </p>

            <Link
              href="/"
              className="mt-7 rounded-xl bg-[#FF3F6C] px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#ed315d]"
            >
              EXPLORE PRODUCTS
            </Link>
          </div>
        ) : (

          /* WISHLIST PRODUCTS */
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {savedProducts.map((product) => {
              const discount =
                product.mrp > product.price
                  ? Math.round(
                      (1 - product.price / product.mrp) * 100
                    )
                  : 0;

              const isAdded = addedItems.includes(product.id);

              return (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* PRODUCT IMAGE */}
                  <div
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

                    {/* REMOVE FROM WISHLIST */}
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-xl text-[#FF3F6C] shadow-md transition hover:scale-110"
                    >
                      ♥
                    </button>
                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="p-3">
                    <p className="truncate text-xs font-semibold text-gray-400">
                      {product.brand}
                    </p>

                    <h3 className="mt-1 truncate text-sm font-bold text-[#282C3F] dark:text-white">
                      {product.name}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-[#282C3F] dark:text-white">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </span>

                      {product.mrp > product.price && (
                        <s className="text-xs text-gray-400">
                          ₹{Number(product.mrp).toLocaleString("en-IN")}
                        </s>
                      )}
                    </div>

                    {/* ADD TO BAG */}
                    <button
                      type="button"
                      onClick={() => addToBag(product)}
                      className={`mt-4 w-full rounded-lg py-3 text-[10px] font-extrabold tracking-wider text-white transition ${
                        isAdded
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-[#FF3F6C] hover:bg-[#ed315d]"
                      }`}
                    >
                      {isAdded ? "✓ ADDED TO BAG" : "ADD TO BAG"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
