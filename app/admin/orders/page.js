
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  ShoppingBag,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  IndianRupee,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const STATUS_OPTIONS = [
  { label: "All", value: "" },
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Packed", value: "PACKED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Expired", value: "EXPIRED" },
];

const STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

const STATUS_STYLES = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  PACKED: "bg-purple-50 text-purple-700",
  SHIPPED: "bg-indigo-50 text-indigo-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
  EXPIRED: "bg-gray-100 text-gray-600",
};

const PAYMENT_LABELS = {
  UNPAID: "Unpaid",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  PARTIALLY_REFUNDED: "Partially Refunded",
  REFUNDED: "Refunded",
};

const PAYMENT_STYLES = {
  UNPAID: "bg-amber-50 text-amber-700",
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-green-50 text-green-700",
  FAILED: "bg-red-50 text-red-700",
  PARTIALLY_REFUNDED: "bg-purple-50 text-purple-700",
  REFUNDED: "bg-gray-100 text-gray-600",
};

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatAmount = (amount, currency = "INR") => {
  const value = Number(amount || 0);

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString("en-IN")}`;
  }
};

function SummaryCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
      <h2 className="mt-4 text-2xl font-bold text-gray-900">{value}</h2>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 20;

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(currentPage),
        page_size: String(pageSize),
        ordering: "-placed_at",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (activeFilter) {
        params.set("status", activeFilter);
      }

      if (paymentFilter) {
        params.set("payment_status", paymentFilter);
      }

      const data = await apiRequest(
        `/orders/admin/?${params.toString()}`
      );

      const results = Array.isArray(data)
        ? data
        : data?.results || [];

      setOrders(results);
      setTotalCount(data?.count ?? results.length);
      setHasNext(Boolean(data?.next));
      setHasPrevious(Boolean(data?.previous));
    } catch (err) {
      setOrders([]);
      setTotalCount(0);
      setHasNext(false);
      setHasPrevious(false);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, activeFilter, paymentFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const stats = useMemo(() => {
    return [
      {
        title: "Orders on This Page",
        value: orders.length,
        icon: ShoppingBag,
        color: "bg-red-50 text-red-600",
        description: "Records in the current page",
      },
      {
        title: "Pending Orders",
        value: orders.filter((o) => o.status === "PENDING").length,
        icon: Clock3,
        color: "bg-amber-50 text-amber-600",
        description: "Current page only",
      },
      {
        title: "Shipped Orders",
        value: orders.filter((o) => o.status === "SHIPPED").length,
        icon: Truck,
        color: "bg-purple-50 text-purple-600",
        description: "Current page only",
      },
      {
        title: "Delivered Orders",
        value: orders.filter((o) => o.status === "DELIVERED").length,
        icon: CheckCircle2,
        color: "bg-green-50 text-green-600",
        description: "Current page only",
      },
    ];
  }, [orders]);

  const changeFilter = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setActiveFilter("");
    setPaymentFilter("");
    setCurrentPage(1);
  };

  const exportOrders = () => {
    if (!orders.length) {
      alert("No orders available to export.");
      return;
    }

    const headers = [
      "Order Number",
      "Order UUID",
      "Customer ID",
      "Customer Email",
      "Order Date",
      "Amount",
      "Currency",
      "Payment Method",
      "Payment Status",
      "Order Status",
    ];

    const rows = orders.map((order) => [
      order.order_number,
      order.id,
      order.customer_id,
      order.customer_email,
      order.placed_at,
      order.grand_total,
      order.currency,
      order.payment_method,
      order.payment_status,
      order.status,
    ]);

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `orders-page-${currentPage}.csv`;
    anchor.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / ORDERS
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Orders Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage, track and monitor all customer orders.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportOrders}
            disabled={loading || orders.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            <Download size={17} />
            Export Orders
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm font-semibold text-red-700">
            Unable to load orders
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-2 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <SummaryCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {totalCount} total orders found
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search order number..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-64"
                />
              </div>

              <select
                value={paymentFilter}
                onChange={(e) => {
                  setPaymentFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
              >
                <option value="">All Payments</option>
                <option value="UNPAID">Unpaid</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="FAILED">Failed</option>
                <option value="PARTIALLY_REFUNDED">
                  Partially Refunded
                </option>
                <option value="REFUNDED">Refunded</option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                <SlidersHorizontal size={17} />
                Reset
              </button>
            </div>
          </div>

          {/* Status Filters */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {STATUS_OPTIONS.map((filter) => (
              <button
                key={filter.label}
                type="button"
                onClick={() => changeFilter(filter.value)}
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter.value
                    ? "bg-red-600 text-white"
                    : "bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-600"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Order ID</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <Loader2
                      size={30}
                      className="mx-auto animate-spin text-red-500"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading orders...
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4 text-sm font-bold text-red-600">
                        #{order.order_number}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-900">
                          {order.customer_email}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Customer ID: {order.customer_id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(order.placed_at)}
                      </td>

                      <td className="px-5 py-4 text-sm font-bold text-gray-900">
                        {formatAmount(order.grand_total, order.currency)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            PAYMENT_STYLES[order.payment_status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {PAYMENT_LABELS[order.payment_status] ||
                            order.payment_status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            STATUS_STYLES[order.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          aria-label={`View order ${order.order_number}`}
                          className="inline-flex rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <IndianRupee size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {orders.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-5 py-12 text-center">
                        <ShoppingBag
                          size={32}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        <p className="font-semibold text-gray-700">
                          No orders found
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your search or filters.
                        </p>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            Showing{" "}
            {totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1}{" "}
            to {Math.min(currentPage * pageSize, totalCount)} of{" "}
            {totalCount} orders
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrevious || loading}
              onClick={() => setCurrentPage((page) => page - 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-3 text-sm font-semibold text-gray-700">
              Page {currentPage}
            </span>

            <button
              type="button"
              disabled={!hasNext || loading}
              onClick={() => setCurrentPage((page) => page + 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
