
"use client";

import { useEffect, useMemo, useState } from "react";
import HeroSection from "./HeroSection";
import CategoryShowcase from "./CategoryShowcase";
import Navbar from "./Navbar";
import { PRODUCTS, CATS } from "../lib/data";
import TopBrands from "./TopBrands";
import BestOfFashion from "./BestOfFashion";
import NewArrivals from "./NewArrivals";
import Footer from "./Footer";

const inr = (n) => "₹" + n.toLocaleString("en-IN");

const getDiscount = (product) => {
  if (!product.mrp || product.mrp <= product.price) return 0;
  return Math.round((1 - product.price / product.mrp) * 100);
};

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
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("rel");

  const [wish, setWish] = useState([]);
  const [bag, setBag] = useState({});

  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // LOAD SAVED DATA AND THEME
  useEffect(() => {
    try {
      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const savedTheme =
        localStorage.getItem("styla_dark") === "1";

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

  // DEALS OF THE DAY
  const dealProducts = useMemo(() => {
    return [...PRODUCTS]
      .filter((p) => p.mrp > p.price)
      .sort((a, b) => getDiscount(b) - getDiscount(a))
      .slice(0, 5);
  }, []);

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
          nextTheme ? "1" : "0"
        );
      } catch (error) {
        console.error("Unable to save theme:", error);
      }

      return nextTheme;
    });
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

  // WISHLIST BUTTON
  const handleWishlistClick = () => {
    alert("Wishlist page coming soon!");
  };

  // RESET TO HOMEPAGE
  const handleHome = () => {
    setCat("All");
    setQ("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* NAVBAR */}
      <Navbar
        cat={cat}
        setCat={handleCategorySelect}
        q={q}
        setQ={setQ}
        wishCount={wish.length}
        bagCount={count}
        onBagClick={() => setOpen(true)}
        onWishlistClick={handleWishlistClick}
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      {/* HERO SECTION */}
      <HeroSection onShop={handleCategorySelect} />

      {/* CATEGORY SHOWCASE */}
      <CategoryShowcase onSelect={handleCategorySelect} />

      {/* DEALS OF THE DAY */}
      {dealProducts.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-4 py-10 lg:px-8">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-2 text-[10px] font-extrabold tracking-[0.3em] text-rose-600 sm:text-xs">
                LIMITED TIME OFFERS
              </p>

              <h2 className="text-2xl font-black tracking-tight text-[#282C3F] dark:text-white sm:text-3xl">
                Deals of the Day
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Grab your favourites before these deals are gone.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCat("All");
                setQ("");
                document.getElementById("products")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="text-xs font-extrabold tracking-wider text-rose-600 transition hover:text-rose-700"
            >
              VIEW ALL PRODUCTS →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {dealProducts.map((p) => (
              <article
                key={p.id}
                className="group overflow-hidden rounded-xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
              >
                {/* DEAL PRODUCT IMAGE */}
                <ProductImage
                  product={p}
                  className="h-44 sm:h-60"
                />

                <div className="relative -mt-0">
                  {/* DISCOUNT BADGE */}
                  <span className="absolute -top-[11.5rem] left-2 z-10 rounded bg-rose-600 px-2 py-1 text-[10px] font-extrabold text-white sm:-top-[15.5rem] sm:left-3 sm:top-3">
                    {getDiscount(p)}% OFF
                  </span>

                  {/* WISHLIST */}
                  <button
                    type="button"
                    onClick={() => toggleWish(p.id)}
                    aria-label={
                      wish.includes(p.id)
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    className="absolute -top-[11.5rem] right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-base shadow-sm transition hover:scale-110 sm:-top-[15.5rem] sm:right-3"
                  >
                    {wish.includes(p.id) ? "❤️" : "🤍"}
                  </button>

                  {/* RATING */}
                  <span className="absolute -top-8 left-2 z-10 rounded bg-white/90 px-2 py-1 text-[10px] font-bold text-gray-800">
                    ★ {p.rating}
                  </span>
                </div>

                {/* PRODUCT DETAILS */}
                <div className="p-3">
                  <h3 className="truncate text-sm font-extrabold text-[#282C3F] dark:text-white">
                    {p.brand}
                  </h3>

                  <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                    {p.name}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                      {inr(p.price)}
                    </span>

                    <s className="text-[10px] text-gray-400">
                      {inr(p.mrp)}
                    </s>
                  </div>

                  <p className="mt-1 text-[10px] font-bold text-rose-600">
                    You save {inr(p.mrp - p.price)}
                  </p>

                  <button
                    type="button"
                    onClick={() => add(p.id)}
                    className="mt-3 w-full rounded-md bg-[#282C3F] py-2.5 text-[10px] font-extrabold tracking-wider text-white transition hover:bg-rose-600 sm:text-xs"
                  >
                    ADD TO BAG
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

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

      {/* PRODUCTS SECTION */}
      <main
        id="products"
        className="mx-auto max-w-[1500px] px-4 py-10 lg:px-8"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white sm:text-2xl">
              {cat === "All" ? "Trending Now" : cat}
            </h2>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {list.length} products available
            </p>
          </div>

          {/* SORTING */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            aria-label="Sort products"
          >
            <option value="rel">Recommended</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {/* PRODUCT GRID */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.length === 0 && (
            <p className="col-span-full py-16 text-center text-gray-500 dark:text-gray-400">
              No products found. Try another search or category.
            </p>
          )}

          {list.map((p) => (
            <article
              key={p.id}
              className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
            >
              {/* PRODUCT IMAGE */}
              <div className="relative">
                <ProductImage
                  product={p}
                  className="h-48 sm:h-64"
                />

                {/* WISHLIST BUTTON */}
                <button
                  type="button"
                  onClick={() => toggleWish(p.id)}
                  aria-label={
                    wish.includes(p.id)
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                  className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm dark:bg-gray-900/90"
                >
                  {wish.includes(p.id) ? "❤️" : "🤍"}
                </button>

                {/* RATING */}
                <span className="absolute bottom-3 left-3 z-10 rounded bg-white/90 px-2 py-1 text-xs font-semibold dark:bg-gray-900/90">
                  ★ {p.rating}
                </span>
              </div>

              {/* PRODUCT DETAILS */}
              <div className="p-3">
                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                  {p.brand}
                </h3>

                <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                  {p.name}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1 text-xs">
                  <b className="text-gray-900 dark:text-white">
                    {inr(p.price)}
                  </b>

                  <s className="text-gray-400">
                    {inr(p.mrp)}
                  </s>

                  {p.mrp > 0 && (
                    <span className="font-semibold text-rose-600">
                      ({getDiscount(p)}% off)
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => add(p.id)}
                  className="mt-4 w-full rounded bg-rose-600 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
                >
                  ADD TO BAG
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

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
        className={`fixed right-0 top-0 z-[60] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* DRAWER HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-bold dark:text-white">
              Shopping Bag
            </h2>

            <p className="text-xs text-gray-500">
              {count} items in your bag
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close bag"
            className="text-xl dark:text-white"
          >
            ✕
          </button>
        </div>

        {/* BAG ITEMS */}
        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-5xl">🛍️</p>

              <p className="mt-4 font-semibold dark:text-white">
                Your bag is empty
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Add something you love!
              </p>
            </div>
          )}

          {items.map(({ p, n }) => (
            <div
              key={p.id}
              className="flex items-center gap-3 border-b border-gray-200 py-4 dark:border-gray-800"
            >
              {/* PRODUCT IMAGE */}
              <ProductImage
                product={p}
                className="h-16 w-16 shrink-0 rounded"
              />

              {/* PRODUCT INFORMATION */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold dark:text-white">
                  {p.brand}
                </p>

                <p className="truncate text-xs text-gray-500">
                  {p.name}
                </p>

                <p className="mt-1 text-sm font-bold dark:text-white">
                  {inr(p.price)}
                </p>
              </div>

              {/* QUANTITY CONTROLS */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => dec(p.id)}
                  aria-label="Decrease quantity"
                  className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700 dark:text-white"
                >
                  −
                </button>

                <span className="w-4 text-center text-sm dark:text-white">
                  {n}
                </span>

                <button
                  type="button"
                  onClick={() => add(p.id)}
                  aria-label="Increase quantity"
                  className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700 dark:text-white"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* DRAWER FOOTER */}
        <div className="border-t border-gray-200 p-5 dark:border-gray-800">
          <div className="mb-4 flex justify-between text-lg font-bold dark:text-white">
            <span>Total Amount</span>
            <span>{inr(total)}</span>
          </div>

          <button
            type="button"
            onClick={() =>
              alert(
                count
                  ? "Demo only: connect a backend to place orders."
                  : "Your bag is empty."
              )
            }
            className="w-full rounded bg-rose-600 py-3 font-bold text-white transition hover:bg-rose-700"
          >
            PLACE ORDER
          </button>
        </div>
      </aside>

      {/* FOOTER */}
      <Footer />
    </>
  );
}
