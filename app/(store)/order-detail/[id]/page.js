"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "../../../../lib/api";
import Loading from "../../../../components/ui/Loading";
import ErrorState from "../../../../components/ui/ErrorState";

const card = "rounded-xl border border-gray-200 p-5 text-sm dark:border-gray-700";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    apiRequest(`orders/${id}/`).then(setOrder).catch((err) => setError(err.message));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!order) return <Loading />;

  const address = order.shipping_address;
  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-4 px-5 py-10 dark:text-gray-100">
      <Link href="/orders" className="text-sm font-semibold text-[#FF3F6C]">Back to orders</Link>
      <h1 className="text-2xl font-bold">Order {order.order_number}</h1>
      <p className="text-sm">Status: {order.status}. Payment: {order.payment_status} ({order.payment_method})</p>
      <section className={card}>
        {order.items.map((item) => (
          <p key={item.id} className="flex justify-between gap-3 py-1">
            <span>{item.product_name} × {item.quantity}</span>
            <span>₹{item.line_total}</span>
          </p>
        ))}
        <p className="mt-2 flex justify-between border-t pt-2 font-bold dark:border-gray-700"><span>Total</span><span>₹{order.grand_total}</span></p>
      </section>
      {address && (
        <section className={card}>
          <h2 className="font-bold">Delivery address</h2>
          <p>{address.full_name}, {address.phone}</p>
          <p>{address.address_line_1}, {address.city}, {address.state} {address.postal_code}</p>
        </section>
      )}
    </main>
  );
}
