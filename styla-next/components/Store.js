
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import HeroSection from "./HeroSection";
import CategoryShowcase from "./CategoryShowcase";
import Navbar from "./Navbar";
import { PRODUCTS, CATS } from "../lib/data";
import TopBrands from "./TopBrands";
import BestOfFashion from "./BestOfFashion";
import NewArrivals from "./NewArrivals";
import TrendingNow from "./TrendingNow";
import DealsOfTheDay from "./DealsOfTheDay";
import Footer from "./Footer";

const inr = (n) => "₹" + n.toLocaleString("en-IN");

function ProductImage({ product, className = "" }) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${product.g} ${className}`}
    >
      <div className="absolute inset-0 flex items-center justify-center text-6xl">
        {product.e}
      </div>

      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      )}
    </div>
  );
}

export default function Store() {
  const router = useRouter();

  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("rel");

  const [wish, setWish] = useState([]);
  const [bag, setBag] = useState({});

  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // LOAD SAVED DATA, THEME AND CHECKOUT REDIRECT
  useEffect(() => {
    try {
      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      // Support both old and new theme storage formats
      const savedTheme = ["1", "true"].includes(
        localStorage.getItem("styla_dark")
      );

      setWish(Array.isArray(savedWish) ? savedWish : []);

      setBag(
        savedBag && typeof savedBag === "object"
          ? savedBag
          : {}
      );

      setIsDark(savedTheme);

      document.documentElement.classList.toggle(
        "dark",
        savedTheme
      );

      // OPEN BAG AFTER LOGIN REDIRECT
      const params = new URLSearchParams(window.location.search);

      if (params.get("checkout") === "1") {
        setOpen(true);

        window.history.replaceState({}, "", "/");
      }
    } catch (error) {
      console.error("Unable to load saved store data:", error);
    }

    setReady(true);
  }, []);

  // SAVE WISHLIST AND BAG
  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem("styla_wish", JSON.stringify(wish));
      localStorage.setItem("styla_bag", JSON.stringify(bag));
    } catch (error) {
      console.error("Unable to save store data:", error);
    }
  }, [wish, bag, ready]);

  // FILTER AND SORT PRODUCTS
  const list = useMemo(() => {
    const searchTerm = q.trim().toLowerCase();

    const filtered = PRODUCTS.filter((p) => {
      const matchesCategory =
        cat === "All" || p.cat === cat;

      const matchesSearch = (
        p.name + " " + p.brand
      )
        .toLowerCase()
        .includes(searchTerm);

      return matchesCategory && matchesSearch;
    });

    if (sort === "low") {
      filtered.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      filtered.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    return filtered;
  }, [cat, q, sort]);

  // SHOPPING BAG ITEMS
  const items = Object.entries(bag)
    .map(([id, n]) => ({
      p: PRODUCTS.find((x) => x.id === Number(id)),
      n,
    }))
    .filter((item) => item.p && item.n > 0);

  // TOTAL AMOUNT
  const total = items.reduce(
    (sum, item) => sum + item.p.price * item.n,
    0
  );

  // TOTAL QUANTITY
  const count = items.reduce(
    (sum, item) => sum + item.n,
    0
  );

  // ADD PRODUCT TO BAG
  const add = (id) => {
    setBag((currentBag) => ({
      ...currentBag,
      [id]: (currentBag[id] || 0) + 1,
    }));
  };

  // DECREASE PRODUCT QUANTITY
  const dec = (id) => {
    setBag((currentBag) => {
      const updated = {
        ...currentBag,
        [id]: (currentBag[id] || 0) - 1,
      };

      if (updated[id] <= 0) {
        delete updated[id];
      }

      return updated;
    });
  };

  // TOGGLE WISHLIST
  const toggleWish = (id) => {
    setWish((currentWish) =>
      currentWish.includes(id)
        ? currentWish.filter((item) => item !== id)
        : [...currentWish, id]
    );
  };

  // DARK MODE TOGGLE
  const toggleTheme = () => {
    setIsDark((currentTheme) => {
      const nextTheme = !currentTheme;

      document.documentElement.classList.toggle(
        "dark",
        nextTheme
      );

      try {
        localStorage.setItem(
          "styla_dark",
          nextTheme ? "true" : "false"
        );
      } catch (error) {
        console.error("Unable to save theme:", error);
      }

      return nextTheme;
    });
  };

  // PLACE ORDER - LOGIN REQUIRED
  const handlePlaceOrder = () => {
    if (count === 0) {
      alert("Your bag is empty.");
      return;
    }

    const isLoggedIn =
      localStorage.getItem("styla_logged_in") === "true";

    if (!isLoggedIn) {
      setOpen(false);
      router.push("/login?redirect=%2F%3Fcheckout%3D1");
      return;
    }

    alert(
      "You are logged in! Connect your checkout backend to place the order."
    );
  };

  // CATEGORY SELECTION
  const handleCategorySelect = (category) => {
    const selectedCategory = CATS.includes(category)
      ? category
      : "All";

    setCat(selectedCategory);
    setQ("");

    setTimeout(() => {
      document.getElementById("products")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 100);
  };

  return (
    <main className="min-h-screen bg-[#F5F5F5] text-[#282C3F] transition-colors dark:bg-[#030712] dark:text-[#F9FAFB]">
      {/* NAVBAR */}
      <Navbar
        cat={cat}
        setCat={handleCategorySelect}
        q={q}
        setQ={setQ}
        wishCount={wish.length}
        bagCount={count}
        onBagClick={() => setOpen(true)}
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      {/* HERO SECTION */}
      <HeroSection onShop={handleCategorySelect} />

      {/* CATEGORY SHOWCASE */}
      <CategoryShowcase onSelect={handleCategorySelect} />

      {/* DEALS OF THE DAY */}
      <DealsOfTheDay
        products={PRODUCTS}
        wish={wish}
        onAdd={add}
        onWish={toggleWish}
      />

      {/* TOP BRANDS */}
      <TopBrands
        onSelect={(brand) => {
          setCat("All");
          setQ(brand);

          setTimeout(() => {
            document.getElementById("products")?.scrollIntoView({
              behavior: "smooth",
            });
          }, 100);
        }}
      />

      {/* BEST OF FASHION */}
      <BestOfFashion onSelect={handleCategorySelect} />

      {/* NEW ARRIVALS */}
      <NewArrivals
        wish={wish}
        onAdd={add}
        onWish={toggleWish}
      />

      {/* TRENDING NOW */}
      <TrendingNow
        products={list}
        wish={wish}
        onAdd={add}
        onWish={toggleWish}
        sort={sort}
        setSort={setSort}
        cat={cat}
      />

      {/* BAG BACKDROP */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/50"
        />
      )}

      {/* SHOPPING BAG DRAWER */}
      <aside
        aria-label="Shopping bag"
        aria-hidden={!open}
        className={`fixed right-0 top-0 z-[60] flex h-full w-full max-w-md flex-col bg-white text-[#282C3F] shadow-2xl transition-transform duration-300 dark:bg-[#111827] dark:text-[#F9FAFB] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* DRAWER HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-[#1F2937]">
          <div>
            <h2 className="text-lg font-bold">
              Shopping Bag
            </h2>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              {count} items in your bag
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close bag"
            className="text-xl"
          >
            ✕
          </button>
        </div>

        {/* BAG ITEMS */}
        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-5xl">🛍️</p>

              <p className="mt-4 font-semibold">
                Your bag is empty
              </p>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Add something you love!
              </p>
            </div>
          )}

          {items.map(({ p, n }) => (
            <div
              key={p.id}
              className="flex items-center gap-3 border-b border-gray-200 py-4 dark:border-[#1F2937]"
            >
              <ProductImage
                product={p}
                className="h-16 w-16 shrink-0 rounded"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {p.brand}
                </p>

                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                  {p.name}
                </p>

                <p className="mt-1 text-sm font-bold">
                  {inr(p.price)}
                </p>
              </div>

              {/* QUANTITY CONTROLS */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => dec(p.id)}
                  aria-label="Decrease quantity"
                  className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700"
                >
                  −
                </button>

                <span className="w-4 text-center text-sm">
                  {n}
                </span>

                <button
                  type="button"
                  onClick={() => add(p.id)}
                  aria-label="Increase quantity"
                  className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* DRAWER FOOTER */}
        {count > 0 && (
          <div className="border-t border-gray-200 p-5 dark:border-[#1F2937]">
            <div className="mb-4 flex justify-between text-lg font-bold">
              <span>Total Amount</span>
              <span>{inr(total)}</span>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full rounded bg-[#FF3F6C] py-3 font-bold text-white transition hover:bg-[#E8325E]"
            >
              PLACE ORDER
            </button>
          </div>
        )}
      </aside>

      {/* FOOTER */}
      <Footer />
    </main>
  );
}
