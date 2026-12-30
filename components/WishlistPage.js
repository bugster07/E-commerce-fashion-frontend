
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { apiRequest } from "../lib/api";
import { PRODUCTS } from "../lib/data";
import Navbar from "./Navbar";
import Footer from "./Footer";

function getList(response) {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data?.items)) return data.data.items;
  if (Array.isArray(data?.data?.results)) return data.data.results;

  return [];
}

function getProductId(item) {
  if (item?.product && typeof item.product === "object") {
    return String(item.product.id || "");
  }

  return String(item?.product || item?.product_id || "");
}

function getVariantId(item) {
  if (item?.variant && typeof item.variant === "object") {
    return item.variant.id || null;
  }

  return item?.variant || null;
}

function getItemId(item) {
  return String(item?.id || "");
}

function getImage(item, localProduct) {
  const product =
    typeof item?.product === "object" ? item.product : {};

  const image =
    item?.thumbnail ||
    product?.primary_image?.image ||
    product?.primary_image_url ||
    product?.primary_image ||
    localProduct?.image ||
    null;

  if (typeof image === "string") return image;
  if (typeof image === "object") return image?.image || image?.url || null;

  return null;
}

export default function WishlistPage() {
  const router = useRouter();

  const [wishlist, setWishlist] = useState([]);
  const [bagCount, setBagCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [busyItem, setBusyItem] = useState("");
  const [clearing, setClearing] = useState(false);

  const [isDark, setIsDark] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const showMessage = useCallback((text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2500);
  }, []);

  // GET /api/v1/wishlist/
  const fetchWishlist = useCallback(async () => {
    try {
      setError("");

      const response = await apiRequest("wishlist/", {
        method: "GET",
        authenticated: true,
      });

      setWishlist(getList(response));
    } catch (err) {
      console.error("Wishlist fetch error:", err);

      setError(
        err.status === 401
          ? "Please log in to view your wishlist."
          : err.message || "Unable to load wishlist."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /api/v1/cart/
  const fetchCartCount = useCallback(async () => {
    try {
      const response = await apiRequest("cart/", {
        method: "GET",
        authenticated: true,
      });

      const cart = response?.data ?? response;

      const items = getList(cart);

      const count =
        cart?.total_items ??
        cart?.item_count ??
        items.reduce(
          (total, item) => total + Number(item.quantity || 1),
          0
        );

      setBagCount(Number(count) || 0);
    } catch (err) {
      console.error("Cart count error:", err);
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
    fetchCartCount();

    const savedTheme = localStorage.getItem("styla_dark");
    setIsDark(savedTheme === "true" || savedTheme === "1");
  }, [fetchWishlist, fetchCartCount]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // Map backend wishlist products to UI
  const savedProducts = useMemo(() => {
    return wishlist.map((item) => {
      const productId = getProductId(item);

      const localProduct = PRODUCTS.find(
        (product) => String(product.id) === productId
      );

      const apiProduct =
        typeof item?.product === "object" ? item.product : {};

      return {
        ...localProduct,
        id: productId,
        wishlistItemId: getItemId(item),
        variantId: getVariantId(item),

        name:
          apiProduct.name ||
          item?.product_name ||
          localProduct?.name ||
          "Product",

        brand:
          apiProduct.brand_name ||
          apiProduct.brand?.name ||
          localProduct?.brand ||
          "STYLA",

        price:
          apiProduct.pricing?.selling_price ??
          apiProduct.selling_price ??
          apiProduct.price ??
          localProduct?.price ??
          0,

        mrp:
          apiProduct.pricing?.mrp ??
          apiProduct.mrp ??
          localProduct?.mrp ??
          0,

        image: getImage(item, localProduct),
      };
    });
  }, [wishlist]);

  // POST /api/v1/wishlist/items/
  const addToWishlist = async (productId, variantId = null) => {
    try {
      setError("");

      await apiRequest("wishlist/items/", {
        method: "POST",
        authenticated: true,
        body: {
          product: productId,
          ...(variantId ? { variant: variantId } : {}),
        },
      });

      await fetchWishlist();
      showMessage("Product added to wishlist.");
    } catch (err) {
      console.error("Add wishlist error:", err);
      showMessage(err.message || "Unable to add product.");
    }
  };

  // DELETE /api/v1/wishlist/items/{item_id}/
  const removeFromWishlist = async (itemId) => {
    if (!itemId) {
      showMessage("Wishlist item ID is unavailable.");
      return;
    }

    try {
      setBusyItem(itemId);

      await apiRequest(
        `wishlist/items/${encodeURIComponent(itemId)}/`,
        {
          method: "DELETE",
          authenticated: true,
        }
      );

      setWishlist((prev) =>
        prev.filter((item) => getItemId(item) !== itemId)
      );

      showMessage("Product removed from wishlist.");
    } catch (err) {
      console.error("Remove wishlist error:", err);
      showMessage(err.message || "Unable to remove product.");
    } finally {
      setBusyItem("");
    }
  };

  // POST /api/v1/cart/items/
  // Then DELETE /api/v1/wishlist/items/{item_id}/
  const addToBag = async (product) => {
    const itemId = product.wishlistItemId;

    if (!itemId) {
      showMessage("Wishlist item ID is unavailable.");
      return;
    }

    try {
      setBusyItem(itemId);

      await apiRequest("cart/items/", {
        method: "POST",
        authenticated: true,
        body: {
          product: product.id,
          ...(product.variantId
            ? { variant: product.variantId }
            : {}),
          quantity: 1,
        },
      });

      await apiRequest(
        `wishlist/items/${encodeURIComponent(itemId)}/`,
        {
          method: "DELETE",
          authenticated: true,
        }
      );

      setWishlist((prev) =>
        prev.filter((item) => getItemId(item) !== itemId)
      );

      await fetchCartCount();

      showMessage(`${product.name} moved to shopping bag.`);
    } catch (err) {
      console.error("Move to cart error:", err);
      showMessage(
        err.message || "Unable to move product to bag."
      );
    } finally {
      setBusyItem("");
    }
  };

  // No bulk-clear endpoint documented.
  // Remove wishlist items individually.
  const clearWishlist = async () => {
    if (!wishlist.length) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove all wishlist items?"
    );

    if (!confirmed) return;

    setClearing(true);

    try {
      const items = [...wishlist];

      for (const item of items) {
        const itemId = getItemId(item);

        if (!itemId) continue;

        await apiRequest(
          `wishlist/items/${encodeURIComponent(itemId)}/`,
          {
            method: "DELETE",
            authenticated: true,
          }
        );
      }

      await fetchWishlist();
      showMessage("Wishlist cleared.");
    } catch (err) {
      console.error("Clear wishlist error:", err);

      await fetchWishlist();

      showMessage(
        err.message || "Some wishlist items could not be removed."
      );
    } finally {
      setClearing(false);
    }
  };

  const toggleTheme = () => {
    const updated = !isDark;

    setIsDark(updated);
    localStorage.setItem("styla_dark", String(updated));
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
        <Navbar
          cat="All"
          setCat={handleCategorySelect}
          q=""
          setQ={() => {}}
          wishCount={savedProducts.length}
          bagCount={bagCount}
          onBagClick={() => router.push("/cart")}
          onThemeToggle={toggleTheme}
          isDark={isDark}
        />

        <section className="mx-auto min-h-[65vh] max-w-[1500px] px-4 pb-8 pt-[100px] sm:px-8 lg:px-12">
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

          {message && (
            <div
              role="status"
              className="fixed right-5 top-24 z-[100] rounded-lg bg-[#282C3F] px-5 py-3 text-sm font-semibold text-white shadow-xl"
            >
              {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
              <button
                type="button"
                onClick={fetchWishlist}
                className="ml-3 font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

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
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                  {savedProducts.length} saved product
                  {savedProducts.length !== 1 ? "s" : ""}
                </p>

                <button
                  type="button"
                  onClick={clearWishlist}
                  disabled={clearing || Boolean(busyItem)}
                  className="text-xs font-extrabold tracking-wider text-rose-600 transition hover:text-rose-700 disabled:opacity-50"
                >
                  {clearing ? "REMOVING..." : "REMOVE ALL"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {savedProducts.map((product) => {
                  const price = Number(product.price || 0);
                  const mrp = Number(product.mrp || 0);

                  const discount =
                    mrp > price && mrp > 0
                      ? Math.round((1 - price / mrp) * 100)
                      : 0;

                  return (
                    <article
                      key={product.wishlistItemId}
                      className="group relative z-0 transform-gpu overflow-hidden rounded-xl border border-gray-100 bg-white transition-all duration-300 ease-out hover:z-10 hover:scale-[1.03] hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 motion-reduce:hover:scale-100"
                    >
                      <div className="relative">
                        <Link
                          href={`/product/${product.id}`}
                          aria-label={`View ${product.name} details`}
                          className="relative flex h-44 items-center justify-center overflow-hidden bg-gray-100 sm:h-60"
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

                        {discount > 0 && (
                          <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded bg-rose-600 px-2 py-1 text-[10px] font-extrabold text-white">
                            {discount}% OFF
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={
                            busyItem === product.wishlistItemId || clearing
                          }
                          onClick={() =>
                            removeFromWishlist(product.wishlistItemId)
                          }
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-base shadow-sm transition hover:scale-110 disabled:opacity-50"
                        >
                          ❤️
                        </button>
                      </div>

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

                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                              ₹{price.toLocaleString("en-IN")}
                            </span>

                            {mrp > price && (
                              <s className="text-[10px] text-gray-400">
                                ₹{mrp.toLocaleString("en-IN")}
                              </s>
                            )}
                          </div>

                          {discount > 0 && (
                            <p className="mt-1 text-[10px] font-bold text-rose-600">
                              You save ₹
                              {(mrp - price).toLocaleString("en-IN")}
                            </p>
                          )}
                        </Link>

                        <Link
                          href={`/product/${product.id}`}
                          className="mt-3 block text-center text-[10px] font-extrabold tracking-wider text-rose-600 hover:underline"
                        >
                          VIEW PRODUCT
                        </Link>

                        <button
                          type="button"
                          disabled={
                            busyItem === product.wishlistItemId || clearing
                          }
                          onClick={() => addToBag(product)}
                          className="mt-3 w-full rounded-md bg-[#282C3F] py-2.5 text-[10px] font-extrabold tracking-wider text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
                        >
                          {busyItem === product.wishlistItemId
                            ? "PLEASE WAIT..."
                            : "ADD TO BAG"}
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
