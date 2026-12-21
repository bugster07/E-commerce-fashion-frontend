
"use client";

import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const trackingSteps = [
  {
    title: "Order Placed",
    description: "Your order has been successfully placed.",
    date: "08 Dec 2026",
    icon: "✓",
  },
  {
    title: "Order Confirmed",
    description: "Your order has been confirmed.",
    date: "08 Dec 2026",
    icon: "✓",
  },
  {
    title: "Packed",
    description: "Your items are being prepared for shipment.",
    date: "09 Dec 2026",
    icon: "📦",
  },
  {
    title: "Shipped",
    description: "Your package is on its way.",
    date: "Pending",
    icon: "🚚",
  },
  {
    title: "Out for Delivery",
    description: "Your package will be delivered soon.",
    date: "Pending",
    icon: "🏠",
  },
  {
    title: "Delivered",
    description: "Your order has been delivered.",
    date: "Pending",
    icon: "✓",
  },
];

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  const handleTrackOrder = (e) => {
    e.preventDefault();
    setError("");
    setOrder(null);

    if (!orderId.trim() || !contact.trim()) {
      setError("Please enter both Order ID and email or phone number.");
      return;
    }

    const savedOrders = JSON.parse(
      localStorage.getItem("styla_orders") || "[]"
    );

    const foundOrder = savedOrders.find((item) => {
      const savedId = String(
        item.id || item.orderId || ""
      ).toLowerCase();

      return savedId === orderId.trim().toLowerCase();
    });

    if (!foundOrder) {
      setError(
        "Order not found. Please check your Order ID and try again."
      );
      return;
    }

    setOrder(foundOrder);
  };

  const orderTotal = order
    ? Number(order.total || order.amount || 0)
    : 0;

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
      <section className="bg-[#FFF0F4] px-5 py-14 text-center md:py-20">
        <span className="inline-block rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
          Order Updates
        </span>

        <h1 className="mt-5 text-3xl font-extrabold md:text-5xl">
          Track Your Order
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Enter your order details to check your order information and
          delivery progress.
        </p>
      </section>

      {/* Tracking Form */}
      <section className="mx-auto max-w-5xl px-5 py-14 md:py-20">
        <div className="mx-auto max-w-2xl rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-9">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0F4] text-2xl">
              📦
            </div>

            <h2 className="mt-5 text-xl font-extrabold">
              Find Your Order
            </h2>

            <p className="mt-2 text-sm text-[#696B79]">
              Enter the details associated with your order.
            </p>
          </div>

          <form onSubmit={handleTrackOrder} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold">
                Order ID
              </label>

              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Example: STY123456"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#FF3F6C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Email or Phone Number
              </label>

              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Enter your email or phone"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#FF3F6C]"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#FF3F6C] py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325c]"
            >
              Track Order →
            </button>
          </form>
        </div>

        {/* Order Result */}
        {order && (
          <div className="mt-10 rounded-2xl border border-gray-100 p-6 md:p-9">
            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-[#9698A3]">
                  ORDER ID
                </p>
                <h2 className="mt-1 text-xl font-extrabold">
                  {order.id || order.orderId}
                </h2>
              </div>

              <span className="w-fit rounded-full bg-[#FFF0F4] px-4 py-2 text-xs font-bold text-[#FF3F6C]">
                {order.status || "Order Placed"}
              </span>
            </div>

            <div className="grid gap-5 py-6 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#9698A3]">Order Amount</p>
                <p className="mt-1 text-lg font-extrabold">
                  ₹{orderTotal.toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#9698A3]">Order Date</p>
                <p className="mt-1 text-sm font-bold">
                  {order.date || order.createdAt || "Not available"}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-7">
              <h3 className="mb-7 text-lg font-extrabold">
                Order Progress
              </h3>

              <div className="space-y-7">
                {trackingSteps.map((step, index) => {
                  const completed = index <= 2;

                  return (
                    <div key={step.title} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                            completed
                              ? "bg-[#FF3F6C] text-white"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          {step.icon}
                        </div>

                        {index !== trackingSteps.length - 1 && (
                          <div
                            className={`mt-2 min-h-8 w-0.5 ${
                              completed
                                ? "bg-[#FF3F6C]"
                                : "bg-gray-200"
                            }`}
                          />
                        )}
                      </div>

                      <div className="pb-2">
                        <h4
                          className={`text-sm font-extrabold ${
                            completed
                              ? "text-[#282C3F]"
                              : "text-gray-400"
                          }`}
                        >
                          {step.title}
                        </h4>

                        <p className="mt-1 text-xs leading-6 text-[#9698A3]">
                          {step.description}
                        </p>

                        <p className="mt-1 text-xs font-semibold text-[#696B79]">
                          {step.date}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <a
              href="/contact"
              className="mt-6 inline-block text-sm font-bold text-[#FF3F6C] hover:underline"
            >
              Need help with your order? Contact Us →
            </a>
          </div>
        )}

        {/* Help */}
        <div className="mt-10 rounded-2xl bg-[#F5F5F6] p-6 text-center">
          <h3 className="font-extrabold">
            Having trouble tracking your order?
          </h3>

          <p className="mt-2 text-sm text-[#696B79]">
            Our support team can help you with order-related questions.
          </p>

          <a
            href="/contact"
            className="mt-4 inline-block text-sm font-bold text-[#FF3F6C]"
          >
            Contact Support →
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
