
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PRODUCTS } from "../lib/data";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ProductReviews from "./ProductReviews";

const inr = (amount) =>
  "₹" + amount.toLocaleString("en-IN");

export default function ProductDetails({ product }) {
  const router = useRouter();

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [wish, setWish] = useState([]);
  const [bagItems, setBagItems] = useState([]);
  const [bagCount, setBagCount] = useState(0);

  const [bagOpen, setBagOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [message, setMessage] = useState("");

  const [selectedImage, setSelectedImage] = useState(
    product.image || ""
  );

  const needsSize = product.cat !== "Accessories";

  const sizes =
    product.cat === "Footwear"
      ? ["6", "7", "8", "9", "10"]
      : product.cat === "Kids"
      ? ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"]
      : ["XS", "S", "M", "L", "XL", "XXL"];

  const discount =
    product.mrp > product.price
      ? Math.round(
          ((product.mrp - product.price) / product.mrp) * 100
        )
      : 0;

  // LOAD BAG AND WISHLIST
  const loadSavedData = () => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const updatedItems = Object.entries(savedBag)
        .map(([id, qty]) => ({
          product: PRODUCTS.find(
            (item) => item.id === Number(id)
          ),
          quantity: Number(qty),
        }))
        .filter(
          (item) =>
            item.product &&
            Number.isFinite(item.quantity) &&
            item.quantity > 0
        );

      setBagItems(updatedItems);

      setBagCount(
        updatedItems.reduce(
          (total, item) => total + item.quantity,
          0
        )
      );

      setWish(Array.isArray(savedWish) ? savedWish : []);
    } catch (error) {
      console.error("Unable to load bag data:", error);
      setBagItems([]);
      setBagCount(0);
      setWish([]);
    }
  };

  // INITIAL LOAD AND THEME
  useEffect(() => {
    const savedTheme =
      localStorage.getItem("styla_dark") === "1";

    setIsDark(savedTheme);

    document.documentElement.classList.toggle(
      "dark",
      savedTheme
    );

    loadSavedData();
  }, []);

  // SYNC STORAGE
  useEffect(() => {
    const handleStorageChange = () => {
      loadSavedData();
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange
      );
    };
  }, []);

  // ADD TO BAG
  const addToBag = () => {
    if (needsSize && !selectedSize) {
      setMessage("Please select a size first.");
      return;
    }

    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      savedBag[product.id] =
        (Number(savedBag[product.id]) || 0) + quantity;

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(savedBag)
      );

      loadSavedData();

      setMessage("Product added to your bag successfully!");
    } catch (error) {
      console.error("Unable to add product:", error);
      setMessage("Unable to add product. Please try again.");
    }
  };

  // DECREASE BAG QUANTITY
  const decreaseQuantity = (id) => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      savedBag[id] = (Number(savedBag[id]) || 0) - 1;

      if (savedBag[id] <= 0) {
        delete savedBag[id];
      }

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(savedBag)
      );

      loadSavedData();
    } catch (error) {
      console.error("Unable to update bag:", error);
    }
  };

  // INCREASE BAG QUANTITY
  const increaseQuantity = (id) => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      savedBag[id] = (Number(savedBag[id]) || 0) + 1;

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(savedBag)
      );

      loadSavedData();
    } catch (error) {
      console.error("Unable to update bag:", error);
    }
  };

  // TOGGLE WISHLIST
  const toggleWishlist = () => {
    try {
      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const updatedWish = savedWish.includes(product.id)
        ? savedWish.filter((id) => id !== product.id)
        : [...savedWish, product.id];

      localStorage.setItem(
        "styla_wish",
        JSON.stringify(updatedWish)
      );

      setWish(updatedWish);
    } catch (error) {
      console.error("Unable to update wishlist:", error);
    }
  };

  // DARK MODE
  const toggleTheme = () => {
    setIsDark((current) => {
      const next = !current;

      document.documentElement.classList.toggle(
        "dark",
        next
      );

      localStorage.setItem(
        "styla_dark",
        next ? "1" : "0"
      );

      return next;
    });
  };

  // BAG TOTAL
  const bagTotal = bagItems.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  // SIMILAR PRODUCTS
  const similarProducts = PRODUCTS.filter(
    (item) =>
      item.cat === product.cat &&
      item.id !== product.id
  ).slice(0, 4);

  // NAVBAR CATEGORY NAVIGATION
  const handleCategorySelect = () => {
    router.push("/");
  };

  return (
    <>
      {/* NAVBAR */}
      <Navbar
        cat="All"
        setCat={handleCategorySelect}
        q=""
        setQ={() => {}}
        wishCount={wish.length}
        bagCount={bagCount}
        onBagClick={() => {
          loadSavedData();
          setBagOpen(true);
        }}
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      {/* PRODUCT DETAILS */}
      <main className="mx-auto max-w-[1500px] px-4 py-8 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">

          {/* PRODUCT IMAGE */}
          <div>
            <div className="group relative overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
              <div
                className={`relative flex min-h-[420px] items-center justify-center bg-gradient-to-br ${product.g} sm:min-h-[600px]`}
              >
                <span className="text-8xl">
                  {product.e}
                </span>

                {selectedImage && (
                  <img
                    src={selectedImage}
                    alt={product.name}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={() => setSelectedImage("")}
                  />
                )}

                {discount > 0 && (
                  <span className="absolute left-5 top-5 rounded bg-rose-600 px-3 py-2 text-sm font-bold text-white">
                    {discount}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="py-2">

            <p className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {product.brand}
            </p>

            <h1 className="mt-2 text-2xl font-bold text-[#282C3F] dark:text-white sm:text-3xl">
              {product.name}
            </h1>

            {/* RATING */}
            <div className="mt-4 inline-flex items-center gap-2 rounded border border-gray-200 px-3 py-2 dark:border-gray-700">
              <span className="font-bold text-[#282C3F] dark:text-white">
                ★ {product.rating}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Customer Rating
              </span>
            </div>

            <hr className="my-6 border-gray-200 dark:border-gray-700" />

            {/* PRICE */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-[#282C3F] dark:text-white">
                {inr(product.price)}
              </span>

              <s className="text-lg text-gray-400">
                {inr(product.mrp)}
              </s>

              {discount > 0 && (
                <span className="text-lg font-bold text-rose-500">
                  {discount}% OFF
                </span>
              )}
            </div>

            <p className="mt-2 text-sm font-medium text-green-600">
              Inclusive of all taxes
            </p>

            <hr className="my-6 border-gray-200 dark:border-gray-700" />

            {/* SIZE SELECTION */}
            {needsSize && (
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="font-bold text-[#282C3F] dark:text-white">
                    SELECT SIZE
                  </h3>

                  <button
                    type="button"
                    className="text-sm font-semibold text-rose-500"
                    onClick={() =>
                      alert("Size chart coming soon!")
                    }
                  >
                    SIZE CHART
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setMessage("");
                      }}
                      className={`flex h-14 min-w-14 items-center justify-center rounded-full border px-4 font-semibold transition ${
                        selectedSize === size
                          ? "border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950"
                          : "border-gray-300 text-[#282C3F] hover:border-rose-500 dark:border-gray-700 dark:text-white"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUANTITY */}
            <div className="mt-8">
              <h3 className="mb-4 font-bold text-[#282C3F] dark:text-white">
                QUANTITY
              </h3>

              <div className="inline-flex items-center gap-5 rounded border border-gray-300 px-4 py-3 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                  className="dark:text-white"
                >
                  −
                </button>

                <span className="font-semibold dark:text-white">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) =>
                      Math.min(10, current + 1)
                    )
                  }
                  className="dark:text-white"
                >
                  +
                </button>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={addToBag}
                className="rounded-lg bg-[#FF3F6C] px-6 py-5 font-bold text-white transition hover:bg-rose-600"
              >
                🛍 ADD TO BAG
              </button>

              <button
                type="button"
                onClick={toggleWishlist}
                className="rounded-lg border border-gray-300 px-6 py-5 font-bold text-[#282C3F] transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:text-white"
              >
                {wish.includes(product.id) ? "❤️" : "♡"} WISHLIST
              </button>
            </div>

            {/* SUCCESS / ERROR MESSAGE */}
            {message && (
              <p
                className={`mt-5 text-sm font-medium ${
                  message.includes("successfully")
                    ? "text-green-600"
                    : "text-rose-600"
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>

        {/* CUSTOMER REVIEWS */}
        <ProductReviews product={product} />

        {/* DELIVERY & SERVICES */}
        <section className="mt-10 border-t border-gray-200 pt-8 dark:border-gray-700">
          <h3 className="font-bold text-[#282C3F] dark:text-white">
            DELIVERY & SERVICES
          </h3>

          <div className="mt-5 space-y-3 text-gray-600 dark:text-gray-300">
            <p>✓ 100% Original Products</p>
            <p>✓ Easy Returns & Exchanges</p>
            <p>✓ Secure Shopping</p>
            <p>✓ Quality Assured</p>
          </div>
        </section>

        {/* SIMILAR PRODUCTS */}
        {similarProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-7 text-2xl font-bold text-[#282C3F] dark:text-white">
              Similar Products
            </h2>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {similarProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="group overflow-hidden rounded-lg border border-gray-100 transition hover:shadow-lg dark:border-gray-800"
                >
                  <div
                    className={`relative flex h-48 items-center justify-center bg-gradient-to-br ${item.g}`}
                  >
                    <span className="text-6xl">
                      {item.e}
                    </span>

                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="p-3">
                    <p className="text-sm font-bold text-[#282C3F] dark:text-white">
                      {item.brand}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                      {item.name}
                    </p>

                    <p className="mt-2 font-bold text-[#282C3F] dark:text-white">
                      {inr(item.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* BAG BACKDROP */}
      {bagOpen && (
        <div
          onClick={() => setBagOpen(false)}
          className="fixed inset-0 z-[80] bg-black/50"
        />
      )}

      {/* BAG DRAWER */}
      <aside
        aria-label="Shopping bag"
        aria-hidden={!bagOpen}
        className={`fixed right-0 top-0 z-[90] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${
          bagOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* DRAWER HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-bold text-[#282C3F] dark:text-white">
              Shopping Bag
            </h2>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              {bagCount} items in your bag
            </p>
          </div>

          <button
            type="button"
            onClick={() => setBagOpen(false)}
            aria-label="Close bag"
            className="text-xl text-[#282C3F] dark:text-white"
          >
            ✕
          </button>
        </div>

        {/* BAG ITEMS */}
        <div className="flex-1 overflow-y-auto px-5">
          {bagItems.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-5xl">🛍️</p>

              <p className="mt-4 font-semibold text-[#282C3F] dark:text-white">
                Your bag is empty
              </p>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Add something you love!
              </p>
            </div>
          ) : (
            bagItems.map(({ product: item, quantity: qty }) => (
              <div
                key={item.id}
                className="flex items-center gap-3 border-b border-gray-200 py-4 dark:border-gray-800"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 shrink-0 rounded object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#282C3F] dark:text-white">
                    {item.brand}
                  </p>

                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    {item.name}
                  </p>

                  <p className="mt-1 text-sm font-bold text-[#282C3F] dark:text-white">
                    {inr(item.price)}
                  </p>
                </div>

                {/* QUANTITY CONTROLS */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => decreaseQuantity(item.id)}
                    aria-label="Decrease quantity"
                    className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700 dark:text-white"
                  >
                    −
                  </button>

                  <span className="w-4 text-center text-sm text-[#282C3F] dark:text-white">
                    {qty}
                  </span>

                  <button
                    type="button"
                    onClick={() => increaseQuantity(item.id)}
                    aria-label="Increase quantity"
                    className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700 dark:text-white"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* DRAWER FOOTER */}
        {bagCount > 0 && (
          <div className="border-t border-gray-200 p-5 dark:border-gray-800">
            <div className="mb-4 flex justify-between text-lg font-bold text-[#282C3F] dark:text-white">
              <span>Total Amount</span>
              <span>{inr(bagTotal)}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setBagOpen(false);
                router.push("/?checkout=1");
              }}
              className="w-full rounded bg-rose-600 py-3 font-bold text-white transition hover:bg-rose-700"
            >
              VIEW BAG & CHECKOUT
            </button>
          </div>
        )}
      </aside>

      {/* FOOTER */}
      <Footer />
    </>
  );
}
