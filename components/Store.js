"use client";

import { AppReviews, HomeBanners } from "./Features";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import HeroSection from "./HeroSection";
import CategoryShowcase from "./CategoryShowcase";
import Navbar from "./Navbar";
import CouponsAndOffers from "./CouponsAndOffers";

import { CATS } from "../lib/data";
import { useCatalog } from "../lib/catalog";

import {
  getCoupon,
  calculateCouponDiscount,
} from "../lib/coupons";

import TopBrands from "./TopBrands";
import BestOfFashion from "./BestOfFashion";
import NewArrivals from "./NewArrivals";
import TrendingNow from "./TrendingNow";
import DealsOfTheDay from "./DealsOfTheDay";
import Footer from "./Footer";

// FORMAT PRICE
const inr = (n) =>
  "₹" + Number(n).toLocaleString("en-IN");

// PRODUCT IMAGE COMPONENT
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

// MAIN STORE COMPONENT
export default function Store() {
  const router = useRouter();
  const { products, loading, error } = useCatalog();

  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("rel");

  const [wish, setWish] = useState([]);
  const [bag, setBag] = useState({});

  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const [appliedCoupon, setAppliedCoupon] = useState("");

  // LOAD SAVED DATA, THEME AND COUPON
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

      const savedCoupon =
        localStorage.getItem("styla_coupon") || "";

      setWish(
        Array.isArray(savedWish) ? savedWish : []
      );

      setBag(
        savedBag && typeof savedBag === "object"
          ? savedBag
          : {}
      );

      setAppliedCoupon(savedCoupon);

      setIsDark(savedTheme);

      document.documentElement.classList.toggle(
        "dark",
        savedTheme
      );

      // OPEN BAG AFTER REDIRECT
      const params = new URLSearchParams(
        window.location.search
      );

      if (params.get("checkout") === "1") {
        window.location.replace("/cart");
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
      localStorage.setItem(
        "styla_wish",
        JSON.stringify(wish)
      );

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(bag)
      );
    } catch (error) {
      console.error("Unable to save store data:", error);
    }
  }, [wish, bag, ready]);

  // SAVE APPLIED COUPON
  useEffect(() => {
    if (!ready) return;

    try {
      if (appliedCoupon) {
        localStorage.setItem(
          "styla_coupon",
          appliedCoupon
        );
      } else {
        localStorage.removeItem("styla_coupon");
      }
    } catch (error) {
      console.error("Unable to save coupon:", error);
    }
  }, [appliedCoupon, ready]);

  // FILTER AND SORT PRODUCTS
  const list = useMemo(() => {
    const searchTerm = q.trim().toLowerCase();

    const filtered = products.filter((p) => {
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
  }, [products, cat, q, sort]);

  // SHOPPING BAG ITEMS
  const items = Object.entries(bag)
    .map(([id, n]) => ({
      p: products.find((x) => String(x.id) === id),
      n: Number(n),
    }))
    .filter((item) => item.p && item.n > 0);

  // SUBTOTAL
  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.p.price) * item.n,
    0
  );

  // ACTIVE COUPON
  const activeCoupon = getCoupon(appliedCoupon);

  // COUPON DISCOUNT
  const couponDiscount = calculateCouponDiscount(
    activeCoupon,
    items
  );

  // FINAL TOTAL
  const total = Math.max(
    0,
    subtotal - couponDiscount
  );

  // TOTAL QUANTITY
  const count = items.reduce(
    (sum, item) => sum + item.n,
    0
  );

  // ADD PRODUCT TO BAG
  // Server cart needs a variant, which is chosen on the product page.
  const add = (id) => router.push(`/product/${id}`);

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

  // REMOVE COUPON
  const removeCoupon = () => {
    setAppliedCoupon("");
    localStorage.removeItem("styla_coupon");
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

      router.push(
        "/login?redirect=%2F%3Fcheckout%3D1"
      );

      return;
    }

    alert(
      `You are logged in! Your total is ${inr(total)}. Connect your checkout backend to place the order.`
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
        onBagClick={() => router.push("/cart")}
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      {/* HERO SECTION */}
      <HeroSection onShop={handleCategorySelect} />

      {/* COUPONS AND OFFERS */}
      <HomeBanners />
      <CouponsAndOffers />

      {(loading || error) && (
        <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
          {loading ? "Loading products..." : error}
        </p>
      )}

      {/* CATEGORY SHOWCASE */}
      <CategoryShowcase onSelect={handleCategorySelect} />

      {/* DEALS OF THE DAY */}
      <DealsOfTheDay
        products={products}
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
      <div id="new-arrivals" className="scroll-mt-28">
        <NewArrivals
          products={products}
          wish={wish}
          onAdd={add}
          onWish={toggleWish}
        />
      </div>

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
        className={`fixed right-0 top-0 z-[60] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${open ? "translate-x-0" : "translate-x-full"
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
            {/* APPLIED COUPON */}
            {appliedCoupon && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900 dark:bg-rose-950/30">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-400">
                      {appliedCoupon} APPLIED ✓
                    </p>

                    <p className="mt-1 text-[10px] text-gray-500">
                      {couponDiscount > 0
                        ? `You saved ${inr(couponDiscount)}`
                        : "Add eligible products or meet the minimum order value."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-xs font-bold text-rose-600 hover:underline"
                  >
                    REMOVE
                  </button>
                </div>
              </div>
            )}

            {/* SUBTOTAL */}
            <div className="mb-2 flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>{inr(subtotal)}</span>
            </div>

            {/* COUPON DISCOUNT */}
            {couponDiscount > 0 && (
              <div className="mb-2 flex justify-between text-sm font-semibold text-green-600">
                <span>Coupon Discount</span>
                <span>-{inr(couponDiscount)}</span>
              </div>
            )}

            {/* FINAL TOTAL */}
            <div className="mb-4 flex justify-between border-t border-gray-200 pt-3 text-lg font-bold dark:border-gray-800 dark:text-white">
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
      <AppReviews />

      <Footer />
    </>
  );
}