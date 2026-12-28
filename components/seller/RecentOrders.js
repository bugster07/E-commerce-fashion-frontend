
"use client";

import Link from "next/link";
import { Eye, ArrowUpRight, ShoppingBag, RefreshCw } from "lucide-react";

function formatCurrency(value) {
  if (value === null || value === undefined || value === "") return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Badge({ value, type }) {
  const styles =
    type === "payment"
      ? {
          Paid: "bg-green-50 text-green-600",
          Pending: "bg-orange-50 text-orange-600",
          Failed: "bg-red-50 text-red-600",
          Refunded: "bg-purple-50 text-purple-600",
        }
      : {
          Delivered: "bg-green-50 text-green-600",
          Processing: "bg-blue-50 text-blue-600",
          Shipped: "bg-purple-50 text-purple-600",
          Pending: "bg-orange-50 text-orange-600",
          Cancelled: "bg-red-50 text-red-600",
        };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${
        styles[value] || "bg-gray-100 text-gray-600"
      }`}
    >
      {value || "Unknown"}
    </span>
  );
}

export default function RecentOrders({
  orders = [],
  loading = false,
  error = "",
  title = "Recent Orders",
  subtitle = "Latest orders received by your store",
  showViewAll = true,
  onRetry,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h3 className="text-base font-bold text-gray-900">{title}</h3>
          <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
        </div>

        {showViewAll && (
          <Link
            href="/seller/orders"
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700"
          >
            View All
            <ArrowUpRight size={15} />
          </Link>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-gray-50">
            <tr className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              <th className="px-5 py-4">Order ID</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Product</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Payment</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <RefreshCw
                    size={23}
                    className="mx-auto animate-spin text-red-500"
                  />
                  <p className="mt-3 text-xs text-gray-500">
                    Loading recent orders...
                  </p>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center">
                  <p className="text-sm font-semibold text-red-600">
                    Unable to load orders
                  </p>
                  <p className="mt-1 text-xs text-gray-400">{error}</p>

                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="mt-3 text-xs font-bold text-red-600 underline"
                    >
                      Try Again
                    </button>
                  )}
                </td>
              </tr>
            ) : orders.length > 0 ? (
              orders.map((order) => {
                const orderId = order.id ?? order.order_id;
                const displayId =
                  order.order_number ||
                  order.order_code ||
                  (orderId ? `#${String(orderId).slice(0, 8)}` : "—");

                const customer =
                  order.customer_name ||
                  order.customer?.name ||
                  order.customer?.full_name ||
                  "—";

                const email =
                  order.customer_email ||
                  order.customer?.email ||
                  "";

                const product =
                  order.product_name ||
                  order.product?.name ||
                  order.items?.[0]?.product_name ||
                  order.items?.[0]?.product?.name ||
                  "Multiple items";

                const amount =
                  order.total_amount ??
                  order.total ??
                  order.amount ??
                  null;

                const payment =
                  order.payment_status ||
                  order.payment?.status ||
                  "Unknown";

                const status = order.status || "Unknown";

                return (
                  <tr
                    key={orderId || displayId}
                    className="text-xs text-gray-600 transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-bold text-gray-800">
                      {displayId}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {customer}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-400">
                        {email}
                      </p>
                    </td>

                    <td className="px-5 py-4">{product}</td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {formatDate(order.created_at || order.date)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-bold text-gray-800">
                      {formatCurrency(amount)}
                    </td>

                    <td className="px-5 py-4">
                      <Badge value={payment} type="payment" />
                    </td>

                    <td className="px-5 py-4">
                      <Badge value={status} type="status" />
                    </td>

                    <td className="px-5 py-4">
                      {orderId ? (
                        <Link
                          href={`/seller/orders/${encodeURIComponent(orderId)}`}
                          title="View order"
                          aria-label={`View order ${displayId}`}
                          className="inline-flex rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Eye size={15} />
                        </Link>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <ShoppingBag
                    size={30}
                    className="mx-auto text-gray-300"
                  />
                  <p className="mt-3 text-sm font-semibold text-gray-600">
                    No orders available
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Seller order information will appear here when available.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
