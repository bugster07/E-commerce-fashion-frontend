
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

/* =========================
   DISCOUNT COUPONS
========================= */

const STORE_COUPONS = [
  {
    id: "coupon-style50",
    title: "FLAT 50% OFF",
    subtitle: "On selected fashion styles",
    code: "STYLE50",
    tag: "LIMITED OFFER",
    gradient: "from-pink-500 to-rose-400",
  },
  {
    id: "coupon-extra20",
    title: "EXTRA 20% OFF",
    subtitle: "On selected collections",
    code: "EXTRA20",
    tag: "SPECIAL DEAL",
    gradient: "from-violet-500 to-purple-400",
  },
  {
    id: "coupon-save300",
    title: "FLAT ₹300 OFF",
    subtitle: "On orders above ₹1999",
    code: "SAVE300",
    tag: "BEST OFFER",
    gradient: "from-orange-500 to-amber-400",
  },
  {
    id: "coupon-fashion40",
    title: "UP TO 40% OFF",
    subtitle: "On selected fashion picks",
    code: "FASHION40",
    tag: "HOT DEAL",
    gradient: "from-blue-500 to-cyan-400",
  },
  {
    id: "coupon-buy2get1",
    title: "BUY 2 GET 1",
    subtitle: "On selected fashion items",
    code: "BUY2GET1",
    tag: "SPECIAL OFFER",
    gradient: "from-emerald-500 to-teal-400",
  },
  {
    id: "coupon-save500",
    title: "FLAT ₹500 OFF",
    subtitle: "On orders above ₹2999",
    code: "SAVE500",
    tag: "EXCLUSIVE DEAL",
    gradient: "from-amber-500 to-orange-400",
  },
];

/* =========================
   DISCOUNTED ITEMS SECTION
   COUPONS ONLY
========================= */

function DiscountedItemsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredCard, setHoveredCard] = useState(false);
  const [copiedCode, setCopiedCode] = useState("");

  const visibleCount = 4;

  const visibleCoupons = Array.from(
    { length: visibleCount },
    (_, index) =>
      STORE_COUPONS[(activeIndex + index) % STORE_COUPONS.length]
  );

  // AUTO ROTATION - EVERY 2 SECONDS
  useEffect(() => {
    if (hoveredCard) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % STORE_COUPONS.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [hoveredCard]);

  // COPY COUPON CODE
  const copyCoupon = async (code) => {
    try {
      await navigator.clipboard.writeText(code);

      setCopiedCode(code);

      window.setTimeout(() => {
        setCopiedCode((current) => (current === code ? "" : current));
      }, 1600);
    } catch (error) {
      console.error("Unable to copy coupon code:", error);
    }
  };

  return (
    <section className="bg-[#F5F5F5] py-10 dark:bg-[#030712] md:py-14">
      <div className="mx-auto max-w-7xl px-4 md:px-8">

        {/* SECTION HEADING */}
        <div className="mb-7">
          <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#FF3F6C] md:text-xs">
            EXCLUSIVE OFFERS FOR YOU
          </p>

          <h2 className="text-2xl font-bold text-[#282C3F] dark:text-white md:text-3xl">
            Discounted Items
          </h2>

          <p className="mt-2 text-xs text-[#696B79] dark:text-gray-400 md:text-sm">
            Grab exciting offers on your favourite styles.
          </p>
        </div>

        {/* COUPON CARDS */}
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {visibleCoupons.map((item) => (
            <div
              key={item.id}
              onMouseEnter={() => setHoveredCard(true)}
              onMouseLeave={() => setHoveredCard(false)}
              className="min-w-0 transition-transform duration-300 ease-out hover:scale-[1.03]"
            >
              <div
                className={`relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br ${item.gradient} p-4 text-white shadow-sm md:min-h-[230px] md:rounded-2xl md:p-6`}
              >
                {/* DECORATIVE CIRCLE */}
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border-[22px] border-white/10" />

                {/* OFFER DETAILS */}
                <div className="relative z-10">
                  <span className="inline-block rounded-full bg-white/20 px-2.5 py-1 text-[9px] font-bold tracking-wider md:text-[10px]">
                    {item.tag}
                  </span>

                  <h3 className="mt-5 text-xl font-extrabold leading-tight md:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-[11px] text-white/90 md:text-xs">
                    {item.subtitle}
                  </p>
                </div>

                {/* COUPON CODE */}
                <div className="relative z-10 mt-5 flex items-center justify-between gap-2 border-t border-white/25 pt-3">
                  <div className="min-w-0">
                    <p className="text-[9px] uppercase tracking-widest text-white/80">
                      Coupon Code
                    </p>

                    <p className="text-sm font-bold tracking-wider md:text-base">
                      {item.code}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyCoupon(item.code)}
                    className="shrink-0 rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-gray-900 transition hover:bg-gray-100 md:text-xs"
                  >
                    {copiedCode === item.code ? "COPIED ✓" : "COPY"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CAROUSEL INDICATORS */}
        <div className="mt-7 flex items-center justify-center gap-2">
          {STORE_COUPONS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show offer ${index + 1}`}
              onClick={() => setActiveIndex(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === activeIndex
                  ? "w-7 bg-[#FF3F6C]"
                  : "w-1.5 bg-gray-300 dark:bg-gray-600"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================
   MAIN STORE COMPONENT
========================= */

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
          nextTheme ? "1" : "0"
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
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      {/* HERO SECTION */}
      <HeroSection onShop={handleCategorySelect} />

      {/* DISCOUNTED ITEMS - COUPONS ONLY */}
      <DiscountedItemsSection />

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
              <ProductImage
                product={p}
                className="h-16 w-16 shrink-0 rounded"
              />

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
        {count > 0 && (
          <div className="border-t border-gray-200 p-5 dark:border-gray-800">
            <div className="mb-4 flex justify-between text-lg font-bold dark:text-white">
              <span>Total Amount</span>
              <span>{inr(total)}</span>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full rounded bg-rose-600 py-3 font-bold text-white transition hover:bg-rose-700"
            >
              PLACE ORDER
            </button>
          </div>
        )}
      </aside>

      {/* FOOTER */}
      <Footer />
    </>
  );
}
