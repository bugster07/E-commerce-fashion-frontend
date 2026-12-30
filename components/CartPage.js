
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "../lib/api";
import Navbar from "./Navbar";
import Footer from "./Footer";

const THEME_KEY = "styla_dark";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getList = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

const getImage = (item) => {
  const product =
    typeof item?.product === "object" ? item.product : {};

  const image =
    item?.thumbnail ||
    product?.thumbnail ||
    product?.image ||
    product?.primary_image?.image ||
    product?.primary_image_url ||
    product?.primary_image ||
    "";

  if (typeof image === "string") return image;
  return image?.url || image?.image || "";
};

const getProductName = (item) => {
  const product =
    typeof item?.product === "object" ? item.product : {};

  return product?.name || product?.title || item?.name || "Product";
};

const getProductId = (item) => {
  if (typeof item?.product === "object") {
    return item.product.id || "";
  }
  return item?.product || item?.product_id || "";
};

const getVariantName = (item) => {
  const variant = item?.variant;
  if (!variant) return "";
  if (typeof variant === "string") return variant;

  return (
    variant.name ||
    variant.title ||
    [
      variant.color?.name || variant.color,
      variant.size?.name || variant.size,
    ]
      .filter(Boolean)
      .join(" / ")
  );
};

const getPrice = (item) => {
  const quantity = Math.max(1, Number(item?.quantity) || 1);

  if (item?.unit_pricing?.final_price != null)
    return Number(item.unit_pricing.final_price);

  if (item?.unit_pricing?.price != null)
    return Number(item.unit_pricing.price);

  if (item?.line_total != null)
    return Number(item.line_total) / quantity;

  if (item?.line_subtotal != null)
    return Number(item.line_subtotal) / quantity;

  return 0;
};

const normalizeCartItem = (item) => {
  const quantity = Math.max(1, Number(item.quantity) || 1);
  const price = getPrice(item);

  const mrp =
    item?.unit_pricing?.mrp != null
      ? Number(item.unit_pricing.mrp)
      : item?.line_mrp != null
        ? Number(item.line_mrp) / quantity
        : price;

  const variant =
    typeof item?.variant === "object" ? item.variant : {};

  return {
    ...item,
    key: String(item.id),
    id: getProductId(item),
    cartItemId: item.id,
    name: getProductName(item),
    brand:
      typeof item?.product === "object"
        ? item.product.brand?.name ||
          item.product.brand_name ||
          ""
        : "",
    image: getImage(item),
    price,
    mrp,
    quantity,
    color: variant?.color?.name || variant?.color || "",
    size: variant?.size?.name || variant?.size || "",
    isAvailable: item.is_available !== false,
    unavailableReason: item.unavailable_reason || "",
    stock: Number(item.stock ?? 0),
    lineTotal: Number(item.line_total ?? price * quantity),
  };
};

export default function CartPage() {
  const router = useRouter();

  const [cart, setCart] = useState(null);
  const [wish, setWish] = useState([]);
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  const [loading, setLoading] = useState(true);
  const [updatingItem, setUpdatingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const [address, setAddress] = useState({
    name: "",
    phone: "",
    pincode: "",
    city: "",
    state: "",
    house: "",
    area: "",
  });

  const [showAddress, setShowAddress] = useState(false);

  const isLoggedIn =
    typeof window !== "undefined" &&
    Boolean(localStorage.getItem("styla_access_token"));

  // FETCH CART
  const fetchCart = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest("cart/", {
        method: "GET",
        authenticated: Boolean(
          typeof window !== "undefined" &&
          localStorage.getItem("styla_access_token")
        ),
      });

      const data = response?.data ?? response;
      setCart(data || null);
    } catch (err) {
      console.error("Cart fetch failed:", err);
      setError(err.message || "Unable to load your cart.");
    } finally {
      setLoading(false);
      setReady(true);
    }
  }, []);

  // FETCH WISHLIST
  const fetchWishlist = useCallback(async () => {
    if (!isLoggedIn) return;

    try {
      const response = await apiRequest("wishlist/", {
        method: "GET",
        authenticated: true,
      });

      setWish(getList(response));
    } catch (err) {
      console.error("Wishlist fetch failed:", err);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    try {
      setIsDark(localStorage.getItem(THEME_KEY) === "true");

      const savedAddress = localStorage.getItem(
        "styla_checkout_address"
      );

      if (savedAddress) {
        setAddress((previous) => ({
          ...previous,
          ...JSON.parse(savedAddress),
        }));
      }
    } catch (err) {
      console.error("Unable to load preferences:", err);
    }

    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist]);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(THEME_KEY, String(isDark));
    }
  }, [isDark, ready]);

  // CART ITEMS
  const cartItems = useMemo(() => {
    return getList(cart).map(normalizeCartItem);
  }, [cart]);

  const itemCount = Number(
    cart?.total_quantity ??
    cart?.total_items ??
    cartItems.reduce((sum, item) => sum + item.quantity, 0)
  );

  const subtotal = Number(
    cart?.subtotal ??
    cartItems.reduce((sum, item) => sum + item.lineTotal, 0)
  );

  const mrpTotal = Number(cart?.mrp_total ?? subtotal);
  const discount = Number(cart?.savings_total ?? 0);
  const taxTotal = Number(cart?.tax_total ?? 0);

  const total = Number(
    cart?.final_total ?? subtotal + taxTotal
  );

  const hasUnavailableItems = Boolean(
    cart?.has_unavailable_items ||
    cartItems.some((item) => !item.isAvailable)
  );

  // UPDATE QUANTITY
  const updateQuantity = async (item, change) => {
    const newQuantity = item.quantity + change;

    if (newQuantity <= 0) {
      await removeItem(item);
      return;
    }

    if (item.stock > 0 && newQuantity > item.stock) {
      alert(`Only ${item.stock} items are available.`);
      return;
    }

    setUpdatingItem(item.key);
    setError("");

    try {
      await apiRequest(`cart/items/${item.cartItemId}/`, {
        method: "PATCH",
        body: { quantity: newQuantity },
        authenticated: isLoggedIn,
      });

      await fetchCart();
    } catch (err) {
      console.error("Quantity update failed:", err);
      alert(err.message || "Unable to update quantity.");
    } finally {
      setUpdatingItem(null);
    }
  };

  // REMOVE CART ITEM
  const removeItem = async (item) => {
    setRemovingItem(item.key);
    setError("");

    try {
      await apiRequest(`cart/items/${item.cartItemId}/`, {
        method: "DELETE",
        authenticated: isLoggedIn,
      });

      await fetchCart();
    } catch (err) {
      console.error("Remove cart item failed:", err);
      alert(err.message || "Unable to remove this item.");
    } finally {
      setRemovingItem(null);
    }
  };

  // CLEAR CART
  const clearCart = async () => {
    if (!cartItems.length) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove all items from your bag?"
    );

    if (!confirmed) return;

    setClearing(true);

    try {
      await apiRequest("cart/clear/", {
        method: "POST",
        authenticated: isLoggedIn,
      });

      await fetchCart();

      setAppliedCoupon("");
      setCouponInput("");
      setCouponMessage("");
    } catch (err) {
      console.error("Clear cart failed:", err);
      alert(err.message || "Unable to clear your cart.");
    } finally {
      setClearing(false);
    }
  };

  // COUPON
  // Keep disabled until the actual Promotions API contract is available.
  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    setAppliedCoupon("");
    setCouponMessage(
      "Coupon validation API is not yet connected."
    );
  };

  const removeCoupon = () => {
    setAppliedCoupon("");
    setCouponInput("");
    setCouponMessage("Coupon removed.");
  };

  // ADDRESS FORM
  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddress((previous) => ({
      ...previous,
      [name]:
        name === "phone" || name === "pincode"
          ? value.replace(/\D/g, "").slice(
              0,
              name === "phone" ? 10 : 6
            )
          : value,
    }));
  };

  // CONTINUE TO CHECKOUT
  const handleCheckout = (event) => {
    event.preventDefault();

    if (!cartItems.length) {
      alert("Your bag is empty.");
      return;
    }

    if (hasUnavailableItems) {
      alert(
        "Some items in your cart are unavailable. Please remove them before checkout."
      );
      return;
    }

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(address.pincode)) {
      alert("Please enter a valid 6-digit PIN code.");
      return;
    }

    const requiredFields = [
      address.name,
      address.city,
      address.state,
      address.house,
      address.area,
    ];

    if (requiredFields.some((value) => !value.trim())) {
      alert("Please complete all delivery address fields.");
      return;
    }

    localStorage.setItem(
      "styla_checkout_address",
      JSON.stringify(address)
    );

    router.push("/checkout");
  };

  const handleBagClick = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!ready || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white dark:bg-[#1E293B]">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading your bag...
        </p>
      </main>
    );
  }

  const cardClass =
    "rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-300 dark:border-gray-800 dark:bg-gray-900";

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-[#F5F5F5] text-[#282C3F] transition-colors duration-300 dark:bg-[#1E293B] dark:text-white">

        <Navbar
          cat="All"
          setCat={() => router.push("/products")}
          q=""
          setQ={() => {}}
          wishCount={wish.length}
          bagCount={itemCount}
          onBagClick={handleBagClick}
          onThemeToggle={() => setIsDark((value) => !value)}
          isDark={isDark}
        />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">

          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3F6C]">
                Your shopping bag
              </p>

              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                My Bag{" "}
                <span className="text-gray-400">
                  ({itemCount} items)
                </span>
              </h1>
            </div>

            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                disabled={clearing}
                className="text-sm font-semibold text-red-500 transition hover:text-red-600 disabled:opacity-50"
              >
                {clearing ? "Clearing..." : "Clear Bag"}
              </button>
            )}
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
              <p>{error}</p>

              <button
                type="button"
                onClick={fetchCart}
                className="mt-2 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {cartItems.length === 0 ? (
            <section
              className={`${cardClass} rounded-2xl p-8 text-center sm:p-14`}
            >
              <div className="mb-5 text-6xl">🛍️</div>

              <h2 className="text-xl font-bold">
                Your bag is empty
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Looks like you haven't added anything to your bag yet.
              </p>

              <Link
                href="/products"
                className="mt-7 inline-flex rounded-lg bg-[#FF3F6C] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#e8325e]"
              >
                Explore Products
              </Link>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">

              <section className="space-y-4">

                {cartItems.map((item) => (
                  <article
                    key={item.key}
                    className="group relative z-0 flex gap-4 transform-gpu overflow-hidden rounded-xl border border-gray-100 bg-white p-4 transition-all duration-300 ease-out hover:z-10 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 sm:p-5"
                  >

                    <Link
                      href={`/product/${item.id}`}
                      className="flex h-32 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F5F5F6] sm:h-40 sm:w-32"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="text-5xl">👕</span>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">

                      <div className="flex justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {item.brand}
                          </p>

                          <Link
                            href={`/product/${item.id}`}
                            className="line-clamp-2 text-sm font-semibold text-[#282C3F] transition hover:text-rose-600 dark:text-white sm:text-base"
                          >
                            {item.name}
                          </Link>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item)}
                          disabled={removingItem === item.key}
                          aria-label={`Remove ${item.name}`}
                          className="text-xl leading-none text-gray-400 transition hover:text-red-500 disabled:opacity-50"
                        >
                          {removingItem === item.key ? "…" : "×"}
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-[#282C3F] dark:text-white">
                          {money(item.price)}
                        </span>

                        {item.mrp > item.price && (
                          <>
                            <span className="text-xs text-gray-400 line-through">
                              {money(item.mrp)}
                            </span>

                            <span className="text-xs font-semibold text-green-600">
                              {Math.round(
                                ((item.mrp - item.price) / item.mrp) * 100
                              )}
                              % OFF
                            </span>
                          </>
                        )}
                      </div>

                      {(item.color || item.size || getVariantName(item)) && (
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
                          {item.color && (
                            <span>
                              Color:{" "}
                              <strong className="text-gray-700 dark:text-gray-200">
                                {item.color}
                              </strong>
                            </span>
                          )}

                          {item.size && (
                            <span>
                              Size:{" "}
                              <strong className="text-gray-700 dark:text-gray-200">
                                {item.size}
                              </strong>
                            </span>
                          )}

                          {!item.color && !item.size && getVariantName(item) && (
                            <span>{getVariantName(item)}</span>
                          )}
                        </div>
                      )}

                      {!item.isAvailable && (
                        <p className="mt-2 text-xs font-semibold text-red-500">
                          {item.unavailableReason || "Currently unavailable"}
                        </p>
                      )}

                      <div className="mt-4 flex items-center justify-between gap-3">

                        <div className="inline-flex overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item, -1)}
                            disabled={updatingItem === item.key}
                            className="h-8 w-9 transition hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>

                          <span className="w-9 text-center text-sm font-semibold leading-8">
                            {updatingItem === item.key
                              ? "..."
                              : item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(item, 1)}
                            disabled={
                              updatingItem === item.key ||
                              (item.stock > 0 && item.quantity >= item.stock)
                            }
                            className="h-8 w-9 transition hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <p className="text-sm font-extrabold text-[#282C3F] dark:text-white">
                          {money(item.lineTotal)}
                        </p>

                      </div>
                    </div>
                  </article>
                ))}

                <Link
                  href="/products"
                  className="inline-flex text-sm font-semibold text-[#FF3F6C] transition hover:underline"
                >
                  ← Continue shopping
                </Link>

              </section>

              <aside className="space-y-5">

                <section className={`${cardClass} p-5`}>
                  <h2 className="text-base font-extrabold text-[#282C3F] dark:text-white">
                    Apply Coupon
                  </h2>

                  <div className="mt-4 flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(event) =>
                        setCouponInput(event.target.value)
                      }
                      placeholder="Enter coupon code"
                      className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-[#282C3F] outline-none transition focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-[#1F2937] dark:text-white dark:placeholder:text-gray-500"
                    />

                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={couponLoading}
                      className="rounded-lg border border-[#FF3F6C] px-4 text-xs font-bold text-[#FF3F6C] transition hover:bg-pink-50 disabled:opacity-50 dark:hover:bg-pink-950/20"
                    >
                      {couponLoading ? "..." : "APPLY"}
                    </button>
                  </div>

                  {couponMessage && (
                    <p className="mt-3 text-xs text-red-500">
                      {couponMessage}
                    </p>
                  )}

                  {appliedCoupon && (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="mt-2 text-xs text-[#FF3F6C] underline"
                    >
                      Remove coupon
                    </button>
                  )}

                  <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                    Apply an available coupon to your order.
                  </p>
                </section>

                <section className={`${cardClass} p-5`}>
                  <h2 className="mb-5 text-base font-extrabold text-[#282C3F] dark:text-white">
                    Price Details
                  </h2>

                  <div className="space-y-3 text-sm">

                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Item MRP
                      </span>
                      <span className="font-semibold">
                        {money(mrpTotal)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Item total
                      </span>
                      <span className="font-semibold">
                        {money(subtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Savings
                      </span>
                      <span className="text-green-600">
                        {discount > 0 ? `−${money(discount)}` : "—"}
                      </span>
                    </div>

                    {taxTotal > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">
                          Tax
                        </span>
                        <span>{money(taxTotal)}</span>
                      </div>
                    )}

                    <div className="flex justify-between border-t border-dashed border-gray-200 pt-4 text-base font-extrabold dark:border-gray-700">
                      <span>Total Amount</span>
                      <span>{money(total)}</span>
                    </div>

                  </div>

                  <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                    Final amount is calculated by the server.
                  </p>
                </section>

                <section className={`${cardClass} p-5`}>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-base font-extrabold text-[#282C3F] dark:text-white">
                      Delivery Address
                    </h2>

                    <button
                      type="button"
                      onClick={() =>
                        setShowAddress((value) => !value)
                      }
                      className="text-xs font-bold text-[#FF3F6C] transition hover:text-rose-600"
                    >
                      {showAddress ? "CLOSE" : "ADD ADDRESS"}
                    </button>
                  </div>

                  {showAddress && (
                    <form
                      onSubmit={handleCheckout}
                      className="mt-5 space-y-3"
                    >
                      <input
                        required
                        name="name"
                        value={address.name}
                        onChange={handleAddressChange}
                        placeholder="Full name"
                        autoComplete="name"
                        className="address-input"
                      />

                      <input
                        required
                        name="phone"
                        value={address.phone}
                        onChange={handleAddressChange}
                        placeholder="10-digit mobile number"
                        inputMode="numeric"
                        autoComplete="tel"
                        maxLength={10}
                        className="address-input"
                      />

                      <input
                        required
                        name="pincode"
                        value={address.pincode}
                        onChange={handleAddressChange}
                        placeholder="6-digit PIN code"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={6}
                        className="address-input"
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <input
                          required
                          name="city"
                          value={address.city}
                          onChange={handleAddressChange}
                          placeholder="City"
                          autoComplete="address-level2"
                          className="address-input"
                        />

                        <input
                          required
                          name="state"
                          value={address.state}
                          onChange={handleAddressChange}
                          placeholder="State"
                          autoComplete="address-level1"
                          className="address-input"
                        />
                      </div>

                      <input
                        required
                        name="house"
                        value={address.house}
                        onChange={handleAddressChange}
                        placeholder="House / Flat / Building"
                        autoComplete="address-line1"
                        className="address-input"
                      />

                      <textarea
                        required
                        name="area"
                        value={address.area}
                        onChange={handleAddressChange}
                        placeholder="Area, street, landmark"
                        rows={3}
                        autoComplete="address-line2"
                        className="address-input resize-none"
                      />

                      <button
                        type="submit"
                        disabled={hasUnavailableItems}
                        className="w-full rounded-lg bg-[#282C3F] py-3 text-sm font-bold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-rose-600"
                      >
                        CONTINUE TO CHECKOUT
                      </button>
                    </form>
                  )}

                  {!showAddress && (
                    <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                      Add your delivery details to continue.
                    </p>
                  )}
                </section>

                <p className="text-center text-xs text-gray-400 dark:text-gray-500">
                  Your cart and pricing are managed securely by Styla.
                </p>

              </aside>
            </div>
          )}

        </main>

        <Footer />

      </div>

      <style jsx global>{`
        .address-input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 11px 12px;
          font-size: 13px;
          background: #ffffff;
          color: #282c3f;
          outline: none;
          transition: border-color 0.2s ease;
        }

        .address-input:focus {
          border-color: #ff3f6c;
        }

        .address-input::placeholder {
          color: #9ca3af;
        }

        .dark .address-input {
          border-color: #374151;
          background: #1f2937;
          color: #f9fafb;
        }

        .dark .address-input::placeholder {
          color: #9ca3af;
        }
      `}</style>

    </div>
  );
}
