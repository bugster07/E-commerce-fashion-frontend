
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

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function CartPage() {
  const router = useRouter();

  const [bag, setBag] = useState({});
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

  useEffect(() => {
    try {
      setBag(JSON.parse(localStorage.getItem(BAG_KEY) || "{}"));
      setWish(JSON.parse(localStorage.getItem(WISH_KEY) || "[]"));
      setIsDark(localStorage.getItem(THEME_KEY) === "true");
    } catch {
      setBag({});
      setWish([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    }
  }, [bag, ready]);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(THEME_KEY, String(isDark));
    }
  }, [isDark, ready]);

  const cartItems = useMemo(() => {
    return Object.entries(bag)
      .map(([id, quantity]) => {
        const product = PRODUCTS.find(
          (item) => String(item.id) === String(id)
        );
        return product
          ? { ...product, quantity: Number(quantity) || 0 }
          : null;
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

  const updateQuantity = (id, change) => {
    setBag((previous) => {
      const next = { ...previous };
      const quantity = (Number(next[id]) || 0) + change;

      if (quantity <= 0) {
        delete next[id];
      } else {
        next[id] = quantity;
      }

      return next;
    });
  };

  const removeItem = (id) => {
    setBag((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
  };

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

  const handleAddressChange = (event) => {
    const { name, value } = event.target;
    setAddress((previous) => ({
      ...previous,
      [name]: name === "phone" || name === "pincode"
        ? value.replace(/\D/g, "").slice(0, name === "phone" ? 10 : 6)
        : value,
    }));
  };

  
const handleCheckout = (event) => {
  event.preventDefault();

  if (!cartItems.length) {
    alert("Your bag is empty.");
    return;
  }

  const isValidPhone = /^[6-9]\d{9}$/.test(address.phone);
  const isValidPincode = /^\d{6}$/.test(address.pincode);

  if (!isValidPhone || !isValidPincode) {
    alert("Please enter a valid 10-digit mobile number and 6-digit PIN code.");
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
    })),
    address: { ...address },
    subtotal,
    discount,
    delivery,
    total,
    coupon: appliedCoupon || null,
  };

  try {
    const previousOrders = JSON.parse(
      localStorage.getItem("styla_orders") || "[]"
    );

    localStorage.setItem(
      "styla_orders",
      JSON.stringify([order, ...previousOrders])
    );

    localStorage.setItem("styla_bag", JSON.stringify({}));

    setBag({});
    router.push(`/orders?placed=${order.id}`);
  } catch {
    alert("Could not save your order. Please try again.");
  }
};

  const handleBagClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!ready) {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading your bag...</p>
      </main>
    );
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-[#F5F5F6] text-[#282C3F] dark:bg-[#151515] dark:text-white transition-colors">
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

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <div className="mb-8">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#FF3F6C] uppercase">
              Your shopping bag
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold">
              My Bag <span className="text-gray-400">({itemCount} items)</span>
            </h1>
          </div>

          {cartItems.length === 0 ? (
            <section className="bg-white dark:bg-[#222] rounded-2xl p-8 sm:p-14 text-center shadow-sm">
              <div className="text-6xl mb-5">🛍️</div>
              <h2 className="text-xl font-bold">Your bag is empty</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Looks like you haven't added anything to your bag yet.
              </p>
              <Link
                href="/products"
                className="inline-flex mt-7 px-7 py-3 rounded-lg bg-[#FF3F6C] text-white text-sm font-semibold hover:bg-[#e8325e] transition"
              >
                Explore Products
              </Link>
            </section>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 lg:gap-8">
              <section className="space-y-4">
                {cartItems.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-[#222] rounded-xl p-4 sm:p-5 shadow-sm flex gap-4"
                  >
                    <Link
                      href={`/product/${item.id}`}
                      className="w-24 h-32 sm:w-32 sm:h-40 shrink-0 rounded-lg overflow-hidden flex items-center justify-center"
                      style={{ background: item.g || "#F5F5F6" }}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-5xl">{item.e || "👕"}</span>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {item.brand}
                          </p>
                          <Link
                            href={`/product/${item.id}`}
                            className="font-semibold text-sm sm:text-base hover:text-[#FF3F6C] line-clamp-2"
                          >
                            {item.name}
                          </Link>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-gray-400 hover:text-red-500 text-xl leading-none"
                        >
                          ×
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="font-bold">{money(item.price)}</span>
                        {item.mrp > item.price && (
                          <>
                            <span className="text-xs text-gray-400 line-through">
                              {money(item.mrp)}
                            </span>
                            <span className="text-xs text-green-600 font-semibold">
                              {Math.round(
                                ((item.mrp - item.price) / item.mrp) * 100
                              )}% OFF
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-9 h-8 hover:bg-gray-100 dark:hover:bg-[#333]"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-9 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-9 h-8 hover:bg-gray-100 dark:hover:bg-[#333]"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <p className="text-sm font-bold">
                          {money(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}

                <Link
                  href="/products"
                  className="inline-flex text-sm font-semibold text-[#FF3F6C] hover:underline"
                >
                  ← Continue shopping
                </Link>
              </section>

              <aside className="space-y-5">
                <section className="bg-white dark:bg-[#222] rounded-xl p-5 shadow-sm">
                  <h2 className="font-bold text-base">Apply Coupon</h2>
                  <div className="flex gap-2 mt-4">
                    <input
                      value={couponInput}
                      onChange={(event) => setCouponInput(event.target.value)}
                      placeholder="Enter coupon code"
                      className="min-w-0 flex-1 border border-gray-200 dark:border-gray-600 bg-transparent rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#FF3F6C]"
                    />
                    <button
                      onClick={applyCoupon}
                      className="px-4 rounded-lg border border-[#FF3F6C] text-[#FF3F6C] text-xs font-bold"
                    >
                      APPLY
                    </button>
                  </div>

                  {couponMessage && (
                    <p className={`text-xs mt-3 ${appliedCoupon ? "text-green-600" : "text-red-500"}`}>
                      {couponMessage}
                    </p>
                  )}

                  {appliedCoupon && (
                    <button
                      onClick={removeCoupon}
                      className="mt-2 text-xs text-[#FF3F6C] underline"
                    >
                      Remove coupon
                    </button>
                  )}

                  <p className="text-xs text-gray-400 mt-3">
                    Try STYLA10 for 10% off on orders above ₹999 (maximum discount ₹500).
                  </p>
                </section>

                <section className="bg-white dark:bg-[#222] rounded-xl p-5 shadow-sm">
                  <h2 className="font-bold text-base mb-5">Price Details</h2>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Item total
                      </span>
                      <span>{money(subtotal)}</span>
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

                    <div className="border-t border-dashed border-gray-200 dark:border-gray-600 pt-4 flex justify-between font-bold text-base">
                      <span>Total Amount</span>
                      <span>{money(total)}</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 mt-4">
                    {subtotal >= 999
                      ? "You have unlocked free delivery."
                      : `Add ${money(999 - subtotal)} more to unlock free delivery.`}
                  </p>
                </section>

                <section className="bg-white dark:bg-[#222] rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-bold text-base">Delivery Address</h2>
                    <button
                      onClick={() => setShowAddress((value) => !value)}
                      className="text-xs text-[#FF3F6C] font-bold"
                    >
                      {showAddress ? "CLOSE" : "ADD ADDRESS"}
                    </button>
                  </div>

                  {showAddress && (
                    <form onSubmit={handleCheckout} className="mt-5 space-y-3">
                      <input
                        required
                        name="name"
                        value={address.name}
                        onChange={handleAddressChange}
                        placeholder="Full name"
                        className="address-input"
                      />
                      <input
                        required
                        name="phone"
                        value={address.phone}
                        onChange={handleAddressChange}
                        placeholder="10-digit mobile number"
                        inputMode="numeric"
                        className="address-input"
                      />
                      <input
                        required
                        name="pincode"
                        value={address.pincode}
                        onChange={handleAddressChange}
                        placeholder="6-digit PIN code"
                        inputMode="numeric"
                        className="address-input"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          required
                          name="city"
                          value={address.city}
                          onChange={handleAddressChange}
                          placeholder="City"
                          className="address-input"
                        />
                        <input
                          required
                          name="state"
                          value={address.state}
                          onChange={handleAddressChange}
                          placeholder="State"
                          className="address-input"
                        />
                      </div>
                      <input
                        required
                        name="house"
                        value={address.house}
                        onChange={handleAddressChange}
                        placeholder="House / Flat / Building"
                        className="address-input"
                      />
                      <textarea
                        required
                        name="area"
                        value={address.area}
                        onChange={handleAddressChange}
                        placeholder="Area, street, landmark"
                        rows={3}
                        className="address-input resize-none"
                      />

                      <button
                        type="submit"
                        className="w-full bg-[#FF3F6C] hover:bg-[#e8325e] text-white rounded-lg py-3 text-sm font-bold transition"
                      >
                        CONTINUE TO PLACE ORDER
                      </button>
                    </form>
                  )}

                  {!showAddress && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                      Add your delivery details to continue.
                    </p>
                  )}
                </section>

                <p className="text-xs text-center text-gray-400">
                  Secure checkout experience · Your details stay on this device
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
          background: transparent;
          color: inherit;
          outline: none;
        }
        .address-input:focus {
          border-color: #ff3f6c;
        }
        .dark .address-input {
          border-color: #4b5563;
        }
      `}</style>
    </div>
  );
}
