
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRODUCTS } from "../lib/data";
import Navbar from "./Navbar";
import Footer from "./Footer";

const BAG_KEY = "styla_bag";
const WISH_KEY = "styla_wish";
const THEME_KEY = "styla_dark";
const ORDERS_KEY = "styla_orders";
const VARIANTS_KEY = "styla_bag_variants";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getItemKey = (item) =>
  `${item.id}-${item.color || "default"}-${item.size || "default"}`;

function normalizeBag(savedBag, savedVariants = {}) {
  if (Array.isArray(savedBag)) {
    return savedBag
      .filter((item) => item && item.id != null)
      .map((item) => ({
        ...item,
        id: String(item.id),
        quantity: Math.max(1, Number(item.quantity) || 1),
        color: item.color || "",
        size: item.size || "",
      }));
  }

  if (savedBag && typeof savedBag === "object") {
    return Object.entries(savedBag)
      .map(([id, quantity]) => {
        const variant = savedVariants?.[id] || {};

        return {
          id: String(id),
          quantity: Math.max(1, Number(quantity) || 1),
          color: variant.color || "",
          size: variant.size || "",
        };
      })
      .filter((item) => item.quantity > 0);
  }

  return [];
}

export default function CartPage() {
  const router = useRouter();

  const [bag, setBag] = useState([]);
  const [wish, setWish] = useState([]);
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");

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

  // Load saved data
  useEffect(() => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem(BAG_KEY) || "[]"
      );

      const savedVariants = JSON.parse(
        localStorage.getItem(VARIANTS_KEY) || "{}"
      );

      const savedWish = JSON.parse(
        localStorage.getItem(WISH_KEY) || "[]"
      );

      setBag(normalizeBag(savedBag, savedVariants));
      setWish(Array.isArray(savedWish) ? savedWish : []);
      setIsDark(localStorage.getItem(THEME_KEY) === "true");
    } catch (error) {
      console.error("Unable to load cart:", error);
      setBag([]);
      setWish([]);
    } finally {
      setReady(true);
    }
  }, []);

  // Save bag
  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [bag, ready]);

  // Save theme
  useEffect(() => {
    if (ready) {
      localStorage.setItem(THEME_KEY, String(isDark));
    }
  }, [isDark, ready]);

  // Cart products
  const cartItems = useMemo(() => {
    return bag
      .map((entry) => {
        const product = PRODUCTS.find(
          (item) => String(item.id) === String(entry.id)
        );

        if (!product) return null;

        return {
          ...product,
          ...entry,
          key: getItemKey(entry),
        };
      })
      .filter((item) => item && item.quantity > 0);
  }, [bag]);

  const itemCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const discount =
    appliedCoupon === "STYLA10"
      ? Math.min(Math.round(subtotal * 0.1), 500)
      : 0;

  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const total = Math.max(0, subtotal - discount + delivery);

  // Update quantity
  const updateQuantity = (key, change) => {
    setBag((previous) =>
      previous
        .map((item) => {
          if (getItemKey(item) !== key) return item;

          return {
            ...item,
            quantity: item.quantity + change,
          };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove product
  const removeItem = (key) => {
    setBag((previous) =>
      previous.filter((item) => getItemKey(item) !== key)
    );
  };

  // Apply coupon
  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();

    if (code !== "STYLA10") {
      setAppliedCoupon("");
      setCouponMessage("Invalid coupon code.");
      return;
    }

    if (subtotal < 999) {
      setAppliedCoupon("");
      setCouponMessage("Minimum cart value of ₹999 is required.");
      return;
    }

    setAppliedCoupon(code);
    setCouponMessage("STYLA10 applied! You saved 10% (up to ₹500).");
  };

  const removeCoupon = () => {
    setAppliedCoupon("");
    setCouponInput("");
    setCouponMessage("Coupon removed.");
  };

  // Address form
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

  // Checkout
  const handleCheckout = (event) => {
    event.preventDefault();

    if (!cartItems.length) {
      alert("Your bag is empty.");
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

    const order = {
      id: `STY${Date.now()}`,
      date: new Date().toISOString(),
      status: "Order Placed",

      items: cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        brand: item.brand,
        price: item.price,
        quantity: item.quantity,
        image: item.image || "",
        emoji: item.e || "👕",
        color: item.color || "",
        size: item.size || "",
      })),

      address: { ...address },
      subtotal,
      discount,
      delivery,
      total,
      coupon: appliedCoupon || null,
    };

    try {
      const storedOrders = JSON.parse(
        localStorage.getItem(ORDERS_KEY) || "[]"
      );

      const previousOrders = Array.isArray(storedOrders)
        ? storedOrders
        : [];

      localStorage.setItem(
        ORDERS_KEY,
        JSON.stringify([order, ...previousOrders])
      );

      localStorage.setItem(BAG_KEY, JSON.stringify([]));
      localStorage.removeItem(VARIANTS_KEY);

      setBag([]);

      router.push(
        `/order-confirmation?order=${encodeURIComponent(order.id)}`
      );
    } catch (error) {
      console.error("Order placement failed:", error);
      alert("Could not save your order. Please try again.");
    }
  };

  const handleBagClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Loading
  if (!ready) {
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

          {/* Page Heading */}
          <div className="mb-8">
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

          {/* Empty Cart */}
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

              {/* Cart Products */}
              <section className="space-y-4">

                {cartItems.map((item) => (
                  <article
                    key={item.key}
                    className="group relative z-0 flex gap-4 transform-gpu overflow-hidden rounded-xl border border-gray-100 bg-white p-4 transition-all duration-300 ease-out hover:z-10 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 sm:p-5"
                  >
                    {/* Product Image */}
                    <Link
                      href={`/product/${item.id}`}
                      className="flex h-32 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg sm:h-40 sm:w-32"
                      style={{ background: item.g || "#F5F5F6" }}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="text-5xl">
                          {item.e || "👕"}
                        </span>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">

                      {/* Product Details */}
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
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-xl leading-none text-gray-400 transition hover:text-red-500"
                        >
                          ×
                        </button>
                      </div>

                      {/* Price */}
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

                      {/* Color and Size */}
                      {(item.color || item.size) && (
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
                        </div>
                      )}

                      {/* Quantity and Total */}
                      <div className="mt-4 flex items-center justify-between gap-3">

                        <div className="inline-flex overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, -1)}
                            className="h-8 w-9 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>

                          <span className="w-9 text-center text-sm font-semibold leading-8">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, 1)}
                            className="h-8 w-9 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <p className="text-sm font-extrabold text-[#282C3F] dark:text-white">
                          {money(item.price * item.quantity)}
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

              {/* Right Sidebar */}
              <aside className="space-y-5">

                {/* Coupon */}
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
                      className="rounded-lg border border-[#FF3F6C] px-4 text-xs font-bold text-[#FF3F6C] transition hover:bg-pink-50 dark:hover:bg-pink-950/20"
                    >
                      APPLY
                    </button>
                  </div>

                  {couponMessage && (
                    <p
                      className={`mt-3 text-xs ${
                        appliedCoupon
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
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
                    Try STYLA10 for 10% off on orders above ₹999
                    (maximum discount ₹500).
                  </p>
                </section>

                {/* Price Details */}
                <section className={`${cardClass} p-5`}>
                  <h2 className="mb-5 text-base font-extrabold text-[#282C3F] dark:text-white">
                    Price Details
                  </h2>

                  <div className="space-y-3 text-sm">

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
                        Coupon discount
                      </span>
                      <span className="text-green-600">
                        {discount ? `−${money(discount)}` : "—"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Delivery
                      </span>
                      <span className={delivery === 0 ? "text-green-600" : ""}>
                        {delivery === 0 ? "FREE" : money(delivery)}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-dashed border-gray-200 pt-4 text-base font-extrabold dark:border-gray-700">
                      <span>Total Amount</span>
                      <span>{money(total)}</span>
                    </div>

                  </div>

                  <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                    {subtotal >= 999
                      ? "You have unlocked free delivery."
                      : `Add ${money(999 - subtotal)} more to unlock free delivery.`}
                  </p>
                </section>

                {/* Delivery Address */}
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
                        className="w-full rounded-lg bg-[#282C3F] py-3 text-sm font-bold text-white transition hover:bg-rose-600 dark:bg-gray-800 dark:hover:bg-rose-600"
                      >
                        CONTINUE TO PLACE ORDER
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
                  Demo checkout · Order details are saved locally
                  on this device.
                </p>

              </aside>
            </div>
          )}

        </main>

        <Footer />

      </div>

      {/* Address Input Styling */}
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
