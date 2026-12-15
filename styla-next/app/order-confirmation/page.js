
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function OrderConfirmationPage() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const orderId = params.get("order");

      const savedOrders = JSON.parse(
        localStorage.getItem("styla_orders") || "[]"
      );

      const currentOrder = savedOrders.find(
        (item) => String(item.id) === String(orderId)
      );

      setOrder(currentOrder || null);
    } catch (error) {
      console.error("Unable to load order:", error);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F6]">
        <p className="text-sm text-gray-500">Loading order details...</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F6] px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-extrabold text-[#282C3F]">
            Order not found
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            We couldn't find this order. Please check your orders.
          </p>
          <Link
            href="/orders"
            className="mt-6 inline-block rounded-xl bg-[#FF3F6C] px-6 py-3 text-sm font-bold text-white"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F5F6] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <section className="rounded-3xl bg-white p-6 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-4xl text-green-600">
            ✓
          </div>

          <p className="mt-6 text-xs font-extrabold tracking-[0.25em] text-[#FF3F6C]">
            STYLA
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-[#282C3F]">
            Order Placed!
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-500">
            Thank you for shopping with Styla. Your demo order has been saved
            successfully.
          </p>

          <div className="mt-7 rounded-xl bg-[#F5F5F6] p-4">
            <p className="text-xs text-gray-500">ORDER ID</p>
            <p className="mt-1 break-all text-lg font-extrabold text-[#282C3F]">
              {order.id}
            </p>
          </div>
        </section>

        <section className="mt-5 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-extrabold text-[#282C3F]">
            Order Summary
          </h2>

          <div className="mt-5 divide-y divide-gray-100">
            {order.items?.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="flex items-center gap-4 py-4"
              >
                <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F5F5F6]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl">
                      {item.emoji || "👕"}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500">{item.brand}</p>
                  <h3 className="mt-1 text-sm font-bold text-[#282C3F]">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="text-sm font-extrabold text-[#282C3F]">
                  {money(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3 border-t border-gray-100 pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>{money(order.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Discount</span>
              <span className="text-green-600">
                -{money(order.discount)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Delivery</span>
              <span>{money(order.delivery)}</span>
            </div>

            <div className="flex justify-between border-t border-dashed border-gray-200 pt-4 text-base font-extrabold text-[#282C3F]">
              <span>Total Paid</span>
              <span>{money(order.total)}</span>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-extrabold text-[#282C3F]">
            Delivery Address
          </h2>

          <div className="mt-4 space-y-1 text-sm leading-6 text-gray-600">
            <p className="font-bold text-[#282C3F]">
              {order.address?.name}
            </p>
            <p>{order.address?.house}</p>
            <p>{order.address?.area}</p>
            <p>
              {order.address?.city}, {order.address?.state} -{" "}
              {order.address?.pincode}
            </p>
            <p>Mobile: {order.address?.phone}</p>
          </div>
        </section>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/orders"
            className="flex-1 rounded-xl bg-[#FF3F6C] px-6 py-4 text-center text-sm font-bold text-white transition hover:bg-[#ed315d]"
          >
            VIEW MY ORDERS
          </Link>

          <Link
            href="/products"
            className="flex-1 rounded-xl border border-gray-200 bg-white px-6 py-4 text-center text-sm font-bold text-[#282C3F] transition hover:bg-gray-50"
          >
            CONTINUE SHOPPING
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Styla demo storefront · Order information is saved locally on this device.
        </p>
      </div>
    </main>
  );
}
