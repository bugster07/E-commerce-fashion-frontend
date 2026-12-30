
"use client";

import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useCatalog } from "../lib/catalog";

export default function RecentlyViewedPage() {
  const [recentProducts, setRecentProducts] = useState([]);
  const [ready, setReady] = useState(false);
  const { products: catalog, loading, error } = useCatalog();

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("styla_recently_viewed") || "[]"
      );

      if (Array.isArray(saved)) {
        const products = saved
          .map((id) =>
            catalog.find(
              (product) => String(product.id) === String(id)
            )
          )
          .filter(Boolean);

        setRecentProducts(products);
      }
    } catch {
      setRecentProducts([]);
    }

    setReady(!loading);
  }, [catalog, loading]);

  const removeProduct = (id) => {
    const updated = recentProducts.filter(
      (product) => String(product.id) !== String(id)
    );

    setRecentProducts(updated);

    localStorage.setItem(
      "styla_recently_viewed",
      JSON.stringify(updated.map((product) => product.id))
    );
  };

  const clearHistory = () => {
    setRecentProducts([]);
    localStorage.removeItem("styla_recently_viewed");
  };

  const addToBag = (product) => {
    try {
      const bag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const id = String(product.id);
      bag[id] = (bag[id] || 0) + 1;

      localStorage.setItem("styla_bag", JSON.stringify(bag));
      alert("Product added to your bag!");
    } catch {
      alert("Unable to update your bag.");
    }
  };

  return (
    <main className="min-h-screen bg-white text-[#282C3F]">
      <Navbar
        cat="All"
        setCat={() => {}}
        q=""
        setQ={() => {}}
        wishCount={0}
        bagCount={0}
        onBagClick={() => (window.location.href = "/cart")}
        isDark={false}
        onThemeToggle={() => {}}
      />

      {/* Hero */}
      <section className="bg-[#FFF0F4] px-5 py-16 text-center md:py-20">
        <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
          Your Shopping History
        </span>

        <h1 className="mt-6 text-3xl font-extrabold md:text-5xl">
          Recently Viewed
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79]">
          Your recently explored styles, all in one place.
          Pick up right where you left off.
        </p>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
              Your Collection
            </p>

            <h2 className="mt-2 text-2xl font-extrabold">
              Recently Explored Products
            </h2>

            <p className="mt-2 text-sm text-[#9698A3]">
              {ready ? `${recentProducts.length} products viewed` : "Loading..."}
            </p>
          </div>

          {recentProducts.length > 0 && (
            <button
              onClick={clearHistory}
              className="rounded-lg border border-gray-200 px-5 py-3 text-xs font-bold text-red-500 transition hover:bg-red-50"
            >
              Clear History ×
            </button>
          )}
        </div>

        {!ready ? (
          <div className="py-24 text-center text-sm text-[#9698A3]">
            Loading your recently viewed products...
          </div>
        ) : recentProducts.length > 0 ? (
          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {recentProducts.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className="relative flex aspect-[4/5] items-center justify-center text-6xl"
                  style={{
                    background:
                      product.g ||
                      "linear-gradient(135deg,#fce7ef,#f5f5f6)",
                  }}
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    "👗"
                  )}

                  <button
                    onClick={() => removeProduct(product.id)}
                    aria-label="Remove from recently viewed"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm text-red-500 shadow-sm transition hover:bg-red-50"
                  >
                    ×
                  </button>
                </div>

                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9698A3]">
                    {product.brand}
                  </p>

                  <h3 className="mt-1 line-clamp-1 text-sm font-bold">
                    {product.name}
                  </h3>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm font-extrabold">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </span>

                    {product.mrp && (
                      <span className="text-xs text-[#9698A3] line-through">
                        ₹{Number(product.mrp).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  {product.rating && (
                    <p className="mt-2 text-xs text-[#696B79]">
                      ⭐ {product.rating}
                    </p>
                  )}

                  <div className="mt-4 flex flex-col gap-2">
                    <a
                      href={`/product/${product.id}`}
                      className="rounded-lg border border-gray-200 py-2.5 text-center text-xs font-bold transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
                    >
                      View Product
                    </a>

                    <button
                      onClick={() => addToBag(product)}
                      className="rounded-lg bg-[#FF3F6C] py-2.5 text-xs font-bold text-white transition hover:bg-[#e8325c]"
                    >
                      Add to Bag
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-gray-200 px-5 py-20 text-center">
            <span className="text-6xl">🛍️</span>

            <h3 className="mt-5 text-xl font-extrabold">
              No Recently Viewed Products
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#696B79]">
              Products you visit will appear here.
              Start exploring the latest styles from Styla.
            </p>

            <a
              href="/products"
              className="mt-7 inline-flex rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325c]"
            >
              Explore Products →
            </a>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
