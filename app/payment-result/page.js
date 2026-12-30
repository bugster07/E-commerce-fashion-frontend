
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api";

function PaymentResultContent() {
  const searchParams = useSearchParams();

  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyOrder() {
      if (!orderId) {
        setError("Order information is missing. We couldn't verify your payment.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(`orders/${orderId}/`);

        if (active) {
          setOrder(response?.data || response);
        }
      } catch (err) {
        if (active) {
          setError(
            err?.message ||
              "We couldn't verify your order status. Please check your orders."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    verifyOrder();

    return () => {
      active = false;
    };
  }, [orderId]);

  const paymentStatus = String(order?.payment_status || "").toUpperCase();
  const isPaid = paymentStatus === "PAID";
  const isCod = String(order?.payment_method || "").toUpperCase() === "COD";

  const title = isPaid
    ? "Payment Successful!"
    : isCod
      ? "Order Placed Successfully!"
      : "Payment Not Completed";

  const description = isPaid
    ? "Your payment has been verified successfully. Thank you for shopping with STYLA."
    : isCod
      ? "Your order has been placed with Cash on Delivery. You can pay when your order arrives."
      : "Your payment is not confirmed yet. Please check your order status before trying again.";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F6] px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#FF3F6C]" />
          <p className="mt-4 text-sm font-medium text-[#696B79]">
            Verifying your order...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F6] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 text-4xl text-[#FF3F6C]">
            !
          </div>

          <p className="mb-3 text-sm font-bold tracking-widest text-[#FF3F6C]">
            STYLA
          </p>

          <h1 className="text-2xl font-extrabold text-[#282C3F]">
            Unable to Verify Order
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#696B79]">
            {error}
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/orders"
              className="rounded-xl bg-[#FF3F6C] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#ed315d]"
            >
              View My Orders
            </Link>

            <Link
              href="/products"
              className="rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-bold text-[#282C3F] hover:bg-gray-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F6] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
        <div
          className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-4xl ${
            isPaid || isCod
              ? "bg-green-50 text-green-600"
              : "bg-rose-50 text-[#FF3F6C]"
          }`}
        >
          {isPaid || isCod ? "✓" : "!"}
        </div>

        <p className="mb-3 text-sm font-bold tracking-widest text-[#FF3F6C]">
          STYLA
        </p>

        <h1 className="text-2xl font-extrabold text-[#282C3F]">
          {title}
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#696B79]">
          {description}
        </p>

        {order && (
          <div className="mt-6 rounded-xl bg-[#F8F8F9] p-4 text-left">
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-[#696B79]">Order Number</span>
              <span className="font-semibold text-[#282C3F]">
                {order.order_number || order.id}
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-3 text-sm">
              <span className="text-[#696B79]">Payment Method</span>
              <span className="font-semibold text-[#282C3F]">
                {order.payment_method || "—"}
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-3 text-sm">
              <span className="text-[#696B79]">Payment Status</span>
              <span
                className={`font-semibold ${
                  isPaid || isCod ? "text-green-600" : "text-rose-600"
                }`}
              >
                {paymentStatus || "UNKNOWN"}
              </span>
            </div>

            {order.grand_total !== undefined && (
              <div className="mt-3 flex justify-between gap-3 text-sm">
                <span className="text-[#696B79]">Total Amount</span>
                <span className="font-bold text-[#282C3F]">
                  {order.currency || "INR"} {order.grand_total}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/orders"
            className="rounded-xl bg-[#FF3F6C] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#ed315d]"
          >
            View My Orders
          </Link>

          <Link
            href="/products"
            className="rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-bold text-[#282C3F] hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F5F6]">
          Loading...
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}
