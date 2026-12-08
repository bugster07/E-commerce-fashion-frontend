
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function OrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [wish, setWish] = useState([]);
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  const placedId = searchParams.get("placed");
  const placedOrder = orders.find((order) => order.id === placedId);

  useEffect(() => {
    try {
      setOrders(JSON.parse(localStorage.getItem("styla_orders") || "[]"));
      setWish(JSON.parse(localStorage.getItem("styla_wish") || "[]"));
      setIsDark(localStorage.getItem("styla_dark") === "true");
    } catch {
      setOrders([]);
      setWish([]);
    }
    setReady(true);
  }, []);

  const itemCount = (order) =>
    order.items.reduce((sum, item) => sum + item.quantity, 0);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleThemeToggle = () => {
    setIsDark((previous) => {
      const next = !previous;
      localStorage.setItem("styla_dark", String(next));
      return next;
    });
  };

  if (!ready) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading your orders...
      </main>
    );
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-[#F5F5F6] text-[#282C3F] dark:bg-[#151515] dark:text-white">
        <Navbar
          cat="All"
          setCat={() => router.push("/products")}
          q=""
          setQ={() => {}}
          wishCount={wish.length}
          bagCount={0}
          onBagClick={() => router.push("/cart")}
          onThemeToggle={handleThemeToggle}
          isDark={isDark}
        />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          {placedOrder && (
            <section className="bg-white dark:bg-[#222] rounded-2xl p-6 sm:p-8 mb-8 text-center shadow-sm">
              <div className="w-14 h-14 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-3xl mx-auto mb-4">
                ✓
              </div>
              <p className="text-xs font-bold tracking-widest text-green-600 uppercase">
                Demo order created
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-2">
                Thank you for shopping!
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Your order has been saved in this browser.
              </p>
              <p className="text-sm font-semibold mt-4">
                Order ID: {placedOrder.id}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                This is a frontend demo. No payment has been processed.
              </p>
            </section>
          )}

          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#FF3F6C] uppercase">
                Your Styla account
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-2">
                My Orders
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                View your order history and order details.
              </p>
            </div>

            <Link
              href="/products"
              className="px-5 py-3 rounded-lg bg-[#FF3F6C] text-white text-sm font-semibold hover:bg-[#e8325e]"
            >
              Continue Shopping
            </Link>
          </div>

          {orders.length === 0 ? (
            <section className="bg-white dark:bg-[#222] rounded-2xl p-10 text-center shadow-sm">
              <div className="text-5xl mb-4">📦</div>
              <h2 className="text-xl font-bold">No orders yet</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Your placed orders will appear here.
              </p>
              <Link
                href="/products"
                className="inline-flex mt-6 px-6 py-3 rounded-lg bg-[#FF3F6C] text-white text-sm font-semibold"
              >
                Start Shopping
              </Link>
            </section>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white dark:bg-[#222] rounded-xl p-5 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-wrap justify-between gap-3 border-b border-gray-100 dark:border-gray-700 pb-4">
                    <div>
                      <p className="text-xs text-gray-400">ORDER ID</p>
                      <p className="font-bold text-sm mt-1">{order.id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">ORDER DATE</p>
                      <p className="font-semibold text-sm mt-1">
                        {formatDate(order.date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">TOTAL</p>
                      <p className="font-bold text-sm mt-1">
                        {money(order.total)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 items-center mt-4">
                    {order.items.slice(0, 3).map((item, index) => (
                      <div
                        key={`${order.id}-${item.id}-${index}`}
                        className="w-16 h-20 rounded-lg bg-[#F5F5F6] dark:bg-[#333] flex items-center justify-center overflow-hidden"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl">{item.emoji || "👕"}</span>
                        )}
                      </div>
                    ))}

                    <div className="flex-1 min-w-[150px]">
                      <p className="font-semibold text-sm">
                        {itemCount(order)} item(s)
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {order.items
                          .slice(0, 2)
                          .map((item) => item.name)
                          .join(", ")}
                        {order.items.length > 2 ? " and more" : ""}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <span className="inline-flex px-3 py-1.5 rounded-full bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300 text-xs font-semibold">
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 dark:border-gray-700 mt-5 pt-4 flex flex-wrap justify-between items-center gap-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Delivery to: {order.address.city}, {order.address.state}
                    </p>
                    <button
                      onClick={() =>
                        router.push(`/orders?details=${order.id}`)
                      }
                      className="text-sm font-bold text-[#FF3F6C] hover:underline"
                    >
                      View Details →
                    </button>
                  </div>

                  {searchParams.get("details") === order.id && (
                    <div className="mt-5 rounded-lg bg-[#F8F8F8] dark:bg-[#303030] p-4">
                      <h3 className="font-bold text-sm mb-3">
                        Order Details
                      </h3>

                      {order.items.map((item, index) => (
                        <div
                          key={`${item.id}-${index}`}
                          className="flex justify-between gap-3 py-2 text-sm"
                        >
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-semibold">
                            {money(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}

                      <div className="border-t border-gray-200 dark:border-gray-600 mt-3 pt-3 text-sm space-y-2">
                        <p>
                          <strong>Delivery address:</strong>{" "}
                          {order.address.name}, {order.address.house},{" "}
                          {order.address.area}, {order.address.city},{" "}
                          {order.address.state} - {order.address.pincode}
                        </p>
                        <p>
                          <strong>Mobile:</strong> {order.address.phone}
                        </p>
                        <p>
                          <strong>Order total:</strong> {money(order.total)}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
}
