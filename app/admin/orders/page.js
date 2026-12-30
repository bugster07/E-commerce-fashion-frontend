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
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Loader2,
  RefreshCw,
  Eye,
  AlertCircle,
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
  PROCESSING: "bg-indigo-50 text-indigo-700",
  PACKED: "bg-purple-50 text-purple-700",
  SHIPPED: "bg-sky-50 text-sky-700",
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

const PAGE_SIZE = 20;
const SEARCH_MAX_LENGTH = 50;

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getResponseData = (response) => response?.data ?? response;

const getOrdersFromResponse = (response) => {
  const data = getResponseData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;

  return [];
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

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
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(Number.isFinite(value) ? value : 0);
  } catch {
    return `${currency} ${Number.isFinite(value) ? value.toLocaleString("en-IN") : "0"}`;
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

      <h2 className="mt-4 text-2xl font-bold text-gray-900">
        {value}
      </h2>

      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [activeFilter, setActiveFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Debounce search input.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Fetch orders from the documented admin orders endpoint.
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(currentPage),
        page_size: String(PAGE_SIZE),
        ordering: "-placed_at",
      });

      if (search) {
        params.set("search", search);
      }

      if (activeFilter) {
        params.set("status", activeFilter);
      }

      if (paymentFilter) {
        params.set("payment_status", paymentFilter);
      }

      const response = await apiRequest(
        `/orders/admin/?${params.toString()}`,
        {
          method: "GET",
          authenticated: true,
        }
      );

      const data = getResponseData(response);
      const results = getOrdersFromResponse(response);

      setOrders(results);
      setTotalCount(
        Number.isFinite(Number(data?.count))
          ? Number(data.count)
          : results.length
      );

      setHasNext(Boolean(data?.next));
      setHasPrevious(Boolean(data?.previous));
    } catch (err) {
      console.error("Admin orders fetch error:", err);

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

  // Summary cards intentionally describe the current page only.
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
        value: orders.filter((order) => order.status === "PENDING").length,
        icon: Clock3,
        color: "bg-amber-50 text-amber-600",
        description: "Current page only",
      },
      {
        title: "Shipped Orders",
        value: orders.filter((order) => order.status === "SHIPPED").length,
        icon: Truck,
        color: "bg-purple-50 text-purple-600",
        description: "Current page only",
      },
      {
        title: "Delivered Orders",
        value: orders.filter((order) => order.status === "DELIVERED").length,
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

  const changePaymentFilter = (value) => {
    setPaymentFilter(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setActiveFilter("");
    setPaymentFilter("");
    setCurrentPage(1);
  };

  // Export only the orders currently loaded on this page.
  const exportOrders = () => {
    if (!orders.length) {
      window.alert("No orders available to export.");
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

    const csv = [headers, ...rows]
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

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const startRecord =
    totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const endRecord = Math.min(currentPage * PAGE_SIZE, totalCount);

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

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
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
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export This Page
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <div className="flex items-start gap-2">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div>
              <p className="text-sm font-semibold text-red-700">
                Unable to load orders
              </p>

              <p className="mt-1 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={fetchOrders}
                disabled={loading}
                className="mt-2 text-sm font-semibold text-red-700 underline disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          </div>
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
        {/* Filters */}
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
              {/* Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchInput}
                  maxLength={SEARCH_MAX_LENGTH}
                  onChange={(event) => {
                    setSearchInput(
                      event.target.value.slice(0, SEARCH_MAX_LENGTH)
                    );
                  }}
                  placeholder="Search orders..."
                  aria-label="Search orders"
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-64"
                />
              </div>

              {/* Payment Filter */}
              <select
                value={paymentFilter}
                onChange={(event) =>
                  changePaymentFilter(event.target.value)
                }
                aria-label="Filter by payment status"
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
                aria-pressed={activeFilter === filter.value}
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
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <Loader2
                      size={30}
                      className="mx-auto animate-spin text-red-500"
                    />

                    <p className="mt-3 text-sm text-gray-500">
                      Loading orders...
                    </p>
                  </td>
                </tr>
              ) : orders.length > 0 ? (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-sm font-bold text-red-600">
                      #{order.order_number || order.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {order.customer_email || "Email unavailable"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Customer ID: {order.customer_id ?? "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(order.placed_at)}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-gray-900">
                      {formatAmount(
                        order.grand_total,
                        order.currency || "INR"
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          PAYMENT_STYLES[order.payment_status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {PAYMENT_LABELS[order.payment_status] ||
                          order.payment_status ||
                          "Unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          STATUS_STYLES[order.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {STATUS_LABELS[order.status] ||
                          order.status ||
                          "Unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        aria-label={`View order ${order.order_number || order.id}`}
                        title="View order details"
                        className="inline-flex rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Eye size={18} />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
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
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            Showing {startRecord} to {endRecord} of {totalCount} orders
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrevious || loading}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              aria-label="Previous page"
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
              aria-label="Next page"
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
