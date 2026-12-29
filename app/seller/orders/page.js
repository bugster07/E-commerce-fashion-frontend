"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "../../../lib/api";
import {
  Search,
  ShoppingBag,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  IndianRupee,
} from "lucide-react";

const PAGE_SIZE = 20;

const titleCase = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const formatMoney = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(
    Number(amount)
  );

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  PACKED: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-violet-50 text-violet-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-600",
  EXPIRED: "bg-gray-100 text-gray-600",
};

const paymentStyles = {
  PAID: "bg-green-50 text-green-700",
  UNPAID: "bg-amber-50 text-amber-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-600",
  PARTIALLY_REFUNDED: "bg-gray-100 text-gray-600",
  REFUNDED: "bg-gray-100 text-gray-600",
};

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  );
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [stats, setStats] = useState({ total: "—", pending: "—", shipped: "—" });

  // Debounce search: the backend allows about 60 reads per minute.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });
    if (query) params.set("search", query);
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (paymentFilter !== "All") params.set("payment_status", paymentFilter);

    setLoading(true);
    setError("");

    apiRequest(`vendor/orders/?${params}`)
      .then((data) => {
        if (!active) return;
        setOrders(data.results);
        setCount(data.count);
      })
      .catch((err) => {
        if (!active) return;
        setOrders([]);
        setCount(0);
        setError(err.message || "Could not load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, query, statusFilter, paymentFilter, reloadKey]);

  useEffect(() => {
    const getCount = (filter) =>
      apiRequest(`vendor/orders/?page_size=1${filter}`).then((d) => d.count);

    Promise.all([
      getCount(""),
      getCount("&status=PENDING"),
      getCount("&status=SHIPPED"),
    ])
      .then(([total, pending, shipped]) =>
        setStats({ total, pending, shipped })
      )
      .catch(() => setStats({ total: "—", pending: "—", shipped: "—" }));
  }, [reloadKey]);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track your store orders.
          </p>
        </div>

        <div className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
          Seller Order Management
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Orders"
          value={stats.total}
          icon={ShoppingBag}
          color="bg-red-50 text-red-600"
        />
        <SummaryCard
          title="Pending Orders"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
        />
        <SummaryCard
          title="Shipped Orders"
          value={stats.shipped}
          icon={Truck}
          color="bg-violet-50 text-violet-600"
        />
        <SummaryCard
          title="Paid Revenue"
          value="—"
          icon={IndianRupee}
          color="bg-green-50 text-green-600"
        />
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            All Orders
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            View and manage customer orders.
          </p>

          <div className="mt-5 flex flex-col gap-3 lg:flex-row">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search order number or customer name..."
                value={search}
                maxLength={150}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-400"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-red-400 sm:w-44"
              >
                <option value="All">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PROCESSING">Processing</option>
                <option value="PACKED">Packed</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="EXPIRED">Expired</option>
              </select>
            </div>

            {/* Payment Filter */}
            <select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400 sm:w-40"
            >
              <option value="All">All Payments</option>
              <option value="UNPAID">Unpaid</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
              <option value="PARTIALLY_REFUNDED">Partially refunded</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4 font-semibold">Order ID</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Items</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Order Status</th>
                <th className="px-5 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {!loading && orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition hover:bg-gray-50/70"
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-gray-900">
                      #{order.suborder_number}
                    </span>
                    <p className="mt-1 text-xs text-gray-400">
                      {order.order_number}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-gray-800">
                      {order.customer_display_name}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {titleCase(order.payment_method)}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {formatDate(order.order_date)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.item_count} items
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    {formatMoney(order.grand_total, order.currency)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${paymentStyles[order.payment_status]}`}
                    >
                      {titleCase(order.payment_status)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[order.status]}`}
                    >
                      {titleCase(order.status)}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/seller/orders/${order.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Eye size={14} />
                      View
                    </Link>
                  </td>
                </tr>
              ))}

              {loading && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    Loading orders...
                  </td>
                </tr>
              )}

              {!loading && !error && orders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <PackageCheck
                      size={32}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 font-medium text-gray-700">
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

        <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
          <div className="flex items-center justify-between gap-3">
            <span>
              Showing {orders.length} of {count} orders
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={loading || page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={loading || page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}