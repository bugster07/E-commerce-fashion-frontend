
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const isSuccess = status === "success";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F6] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
        <div
          className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-4xl ${
            isSuccess
              ? "bg-green-50 text-green-600"
              : "bg-rose-50 text-[#FF3F6C]"
          }`}
        >
          {isSuccess ? "✓" : "!"}
        </div>

        <p className="mb-3 text-sm font-bold tracking-widest text-[#FF3F6C]">
          STYLA
        </p>

        <h1 className="text-2xl font-extrabold text-[#282C3F]">
          {isSuccess ? "Payment Successful!" : "Payment Not Completed"}
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#696B79]">
          {isSuccess
            ? "This is a demo success screen. No real payment has been processed."
            : "Your demo payment was not completed. You can return to your cart and try again."}
        </p>

        <div className="mt-8 flex flex-col gap-3">
          {isSuccess ? (
            <Link
              href="/order-confirmation"
              className="rounded-xl bg-[#FF3F6C] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#ed315d]"
            >
              Continue
            </Link>
          ) : (
            <Link
              href="/cart"
              className="rounded-xl bg-[#FF3F6C] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#ed315d]"
            >
              Return to Cart
            </Link>
          )}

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
        <div className="flex min-h-screen items-center justify-center">
          Loading...
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}
