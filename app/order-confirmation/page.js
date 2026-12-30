"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getPaymentLabel = (status) => {
  const labels = {
    PAID: "Paid",
    UNPAID: "Unpaid",
    PENDING: "Pending",
    FAILED: "Failed",
    PARTIALLY_REFUNDED: "Partially Refunded",
    REFUNDED: "Refunded",
  };

  return labels[status] || status || "Not available";
};

export default function OrderConfirmationPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchOrder = async () => {
      if (!orderId) {
        setError("Order ID is missing. Please check your orders.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(
          `orders/${encodeURIComponent(orderId)}/`,
          {
            method: "GET",
            authenticated: true,
          }
        );

        const orderData = response?.data ?? response;

        if (!orderData?.id) {
          throw new Error("Invalid order details received.");
        }

        if (!cancelled) {
          setOrder(orderData);
        }
      } catch (err) {
        console.error("Unable to load order:", err);

        if (!cancelled) {
          setOrder(null);
          setError(
            err?.message || "Unable to load order details. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const financials = order?.financials || {};
  const address = order?.shipping_address || {};
  const items = order?.items || [];

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F6]">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-pink-100 border-t-[#FF3F6C]" />
          <p className="mt-4 text-sm text-gray-500">
            Loading order details...
          </p>
        </div>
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
            {error || "We couldn't find this order. Please check your orders."}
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

  const paymentStatus = order.payment_status;
  const isPaid = paymentStatus === "PAID";

  return (
    <main className="min-h-screen bg-[#F5F5F6] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-3xl">

        {/* SUCCESS HEADER */}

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
            Thank you for shopping with Styla. Your order details are
            available below.
          </p>

          <div className="mt-7 rounded-xl bg-[#F5F5F6] p-4">
            <p className="text-xs text-gray-500">ORDER NUMBER</p>

            <p className="mt-1 break-all text-lg font-extrabold text-[#282C3F]">
              {order.order_number || order.id}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <span className="rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-700">
              Order: {order.status || "Not available"}
            </span>

            <span
              className={`rounded-full px-4 py-2 text-xs font-bold ${
                isPaid
                  ? "bg-green-50 text-green-700"
                  : "bg-orange-50 text-orange-700"
              }`}
            >
              Payment: {getPaymentLabel(paymentStatus)}
            </span>
          </div>
        </section>

        {/* ORDER SUMMARY */}

        <section className="mt-5 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-extrabold text-[#282C3F]">
            Order Summary
          </h2>

          <div className="mt-5 divide-y divide-gray-100">
            {items.length > 0 ? (
              items.map((item, index) => (
                <div
                  key={item.id || `${item.product_sku}-${index}`}
                  className="flex items-center gap-4 py-4"
                >
                  <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F5F5F6]">
                    {item.product_image ? (
                      <img
                        src={item.product_image}
                        alt={item.product_name || "Product"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl">👕</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-500">
                      {item.brand_name || ""}
                    </p>

                    <h3 className="mt-1 text-sm font-bold text-[#282C3F]">
                      {item.product_name || "Product"}
                    </h3>

                    {item.variant_sku && (
                      <p className="mt-1 text-xs text-gray-500">
                        SKU: {item.variant_sku}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-extrabold text-[#282C3F]">
                    {money(item.line_total)}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-gray-500">
                No order items available.
              </p>
            )}
          </div>

          {/* FINANCIAL BREAKDOWN */}

          <div className="mt-5 space-y-3 border-t border-gray-100 pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>{money(financials.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Discount</span>
              <span className="text-green-600">
                -{money(financials.discount_total)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Tax</span>
              <span>{money(financials.tax_total)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Delivery</span>
              <span>{money(financials.shipping_charge)}</span>
            </div>

            {Number(financials.cod_fee) > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500">COD Fee</span>
                <span>{money(financials.cod_fee)}</span>
              </div>
            )}

            <div className="flex justify-between border-t border-dashed border-gray-200 pt-4 text-base font-extrabold text-[#282C3F]">
              <span>Order Total</span>
              <span>{money(financials.grand_total ?? order.grand_total)}</span>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#F5F5F6] p-4 text-sm">
            <p className="text-gray-500">Payment Method</p>
            <p className="mt-1 font-bold text-[#282C3F]">
              {order.payment_method || "Not available"}
            </p>
          </div>
        </section>

        {/* DELIVERY ADDRESS */}

        <section className="mt-5 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-extrabold text-[#282C3F]">
            Delivery Address
          </h2>

          <div className="mt-4 space-y-1 text-sm leading-6 text-gray-600">
            <p className="font-bold text-[#282C3F]">
              {address.full_name || "Name not available"}
            </p>

            {address.address_line_1 && <p>{address.address_line_1}</p>}
            {address.address_line_2 && <p>{address.address_line_2}</p>}
            {address.landmark && <p>{address.landmark}</p>}

            <p>
              {[address.city, address.state]
                .filter(Boolean)
                .join(", ")}
              {address.postal_code ? ` - ${address.postal_code}` : ""}
            </p>

            {address.country && <p>{address.country}</p>}

            <p>Mobile: {address.phone || "Not available"}</p>
          </div>
        </section>

        {/* ACTIONS */}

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
          Your order information is retrieved securely from your Styla account.
        </p>
      </div>
    </main>
  );
}