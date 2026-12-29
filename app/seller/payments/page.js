
"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";
import {
  IndianRupee,
  Wallet,
  TrendingUp,
  Clock,
  Search,
  Download,
  CreditCard,
  Building2,
  AlertTriangle,
  X,
  RefreshCw,
  FileText,
} from "lucide-react";

const paymentStyles = {
  PAID: "bg-green-50 text-green-700",
  UNPAID: "bg-gray-100 text-gray-600",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-600",
  PARTIALLY_REFUNDED: "bg-orange-50 text-orange-700",
  REFUNDED: "bg-gray-100 text-gray-600",
};

const formatMoney = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-gray-900">
        {value}
      </h3>

      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function SellerPaymentsPage() {
  const [orders, setOrders] = useState([]);
  const [count, setCount] = useState(0);

  const [sales, setSales] = useState([]);
  const [bankAccount, setBankAccount] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("Transactions");

  const [loading, setLoading] = useState(true);
  const [salesLoading, setSalesLoading] = useState(true);
  const [bankLoading, setBankLoading] = useState(true);

  const [error, setError] = useState("");
  const [salesError, setSalesError] = useState("");
  const [bankError, setBankError] = useState("");

  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const PAGE_SIZE = 20;

  // Fetch actual seller order payment records.
  useEffect(() => {
    let active = true;

    async function fetchOrders() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          page_size: String(PAGE_SIZE),
          ordering: "-created_at",
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (filter !== "All") {
          params.set("payment_status", filter);
        }

        const response = await apiRequest(
          `vendor/orders/?${params.toString()}`
        );

        if (!active) return;

        setOrders(
          Array.isArray(response?.results)
            ? response.results
            : []
        );

        setCount(Number(response?.count || 0));
      } catch (err) {
        if (!active) return;

        setOrders([]);
        setCount(0);
        setError(err.message || "Unable to load payment records.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchOrders();

    return () => {
      active = false;
    };
  }, [page, search, filter, reloadKey]);

  // Fetch actual seller sales summary.
  useEffect(() => {
    let active = true;

    async function fetchSales() {
      setSalesLoading(true);
      setSalesError("");

      try {
        const response = await apiRequest(
          "vendor/analytics/summary/?period=last_30_days"
        );

        if (!active) return;

        setSales(
          Array.isArray(response?.current?.sales)
            ? response.current.sales
            : []
        );
      } catch (err) {
        if (!active) return;

        setSales([]);
        setSalesError(
          err.message || "Unable to load sales summary."
        );
      } finally {
        if (active) setSalesLoading(false);
      }
    }

    fetchSales();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  // Fetch verified/masked seller bank account.
  useEffect(() => {
    let active = true;

    async function fetchBankAccount() {
      setBankLoading(true);
      setBankError("");

      try {
        const response = await apiRequest(
          "vendors/kyc/bank-account/"
        );

        if (!active) return;
        setBankAccount(response);
      } catch (err) {
        if (!active) return;

        setBankAccount(null);

        setBankError(
          err.status === 404
            ? "No bank account has been registered."
            : err.status === 403
              ? "Bank account access requires an active seller OWNER account."
              : err.message || "Unable to load bank account."
        );
      } finally {
        if (active) setBankLoading(false);
      }
    }

    fetchBankAccount();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  // Currency-wise summary; never combine currencies.
  const salesTotals = useMemo(() => {
    return sales.map((item) => ({
      currency: item.currency,
      gross: Number(item.gross_sales || 0),
      refunded: Number(item.refunded_amount || 0),
      orders: Number(item.orders || 0),
    }));
  }, [sales]);

  const paymentCounts = useMemo(() => ({
    paid: orders.filter((o) => o.payment_status === "PAID").length,
    pending: orders.filter(
      (o) => o.payment_status === "PENDING" ||
        o.payment_status === "UNPAID"
    ).length,
    failed: orders.filter((o) => o.payment_status === "FAILED").length,
  }), [orders]);

  const totalPages = Math.max(
    1,
    Math.ceil(count / PAGE_SIZE)
  );

  const exportTransactions = () => {
    if (!orders.length) return;

    const headers = [
      "Order Number",
      "Suborder Number",
      "Customer",
      "Date",
      "Payment Method",
      "Amount",
      "Currency",
      "Payment Status",
    ];

    const rows = orders.map((order) => [
      order.order_number,
      order.suborder_number,
      order.customer_display_name,
      formatDate(order.created_at),
      order.payment_method,
      order.grand_total,
      order.currency,
      order.payment_status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "seller-order-payment-records.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const masked = bankAccount?.masked || {};

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Payments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track your sales, order payments and payout account.
          </p>
        </div>

        <button
          onClick={() => setReloadKey((k) => k + 1)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Important notice */}
      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <AlertTriangle size={19} className="mt-0.5 shrink-0" />

        <p>
          Order payment information is fetched from the backend.
          Seller earnings, financial ledger and payout transfers
          are not available in the current API contract.
        </p>
      </div>

      {/* Sales statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Gross Sales (30 Days)"
          value={
            salesLoading
              ? "Loading..."
              : salesTotals.length
                ? `${salesTotals.length} currencies`
                : "—"
          }
          icon={IndianRupee}
          color="bg-red-50 text-red-600"
          description="View currency-wise sales below"
        />

        <StatCard
          title="Paid Orders"
          value={loading ? "..." : paymentCounts.paid}
          icon={TrendingUp}
          color="bg-green-50 text-green-600"
          description="On currently loaded page"
        />

        <StatCard
          title="Pending Payments"
          value={loading ? "..." : paymentCounts.pending}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
          description="On currently loaded page"
        />

        <StatCard
          title="Seller Balance"
          value="Unavailable"
          icon={Wallet}
          color="bg-blue-50 text-blue-600"
          description="Backend ledger API not available"
        />

      </div>

      {/* Sales currency breakdown */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-gray-900">
          Sales Overview
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Gross sales and refunded amounts for the last 30 days.
        </p>

        {salesError && (
          <p className="mt-4 text-sm text-red-600">{salesError}</p>
        )}

        {salesLoading ? (
          <p className="py-8 text-center text-sm text-gray-400">
            Loading sales...
          </p>
        ) : salesTotals.length > 0 ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {salesTotals.map((item) => (
              <div
                key={item.currency}
                className="rounded-xl border border-gray-100 bg-gray-50 p-4"
              >
                <p className="text-sm font-semibold text-gray-700">
                  {item.currency}
                </p>

                <p className="mt-3 text-xs text-gray-500">
                  Gross Sales
                </p>

                <p className="mt-1 text-xl font-bold text-gray-900">
                  {formatMoney(item.gross, item.currency)}
                </p>

                <div className="mt-4 flex justify-between gap-2 text-xs">
                  <span className="text-gray-500">
                    Refunded
                  </span>

                  <span className="font-semibold text-red-600">
                    {formatMoney(item.refunded, item.currency)}
                  </span>
                </div>

                <div className="mt-2 flex justify-between gap-2 text-xs">
                  <span className="text-gray-500">
                    Orders
                  </span>

                  <span className="font-semibold text-gray-800">
                    {item.orders}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-400">
            No sales data available.
          </p>
        )}
      </div>

      {/* Payout account */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gray-100 p-3 text-gray-600">
              <Building2 size={23} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Payout Account
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Registered bank beneficiary information
              </p>
            </div>
          </div>

          {!bankLoading && bankAccount && (
            <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {bankAccount.state || "Registered"}
            </span>
          )}
        </div>

        {bankLoading ? (
          <p className="mt-5 text-sm text-gray-400">
            Loading bank account...
          </p>
        ) : bankAccount ? (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">

            <div>
              <p className="text-xs text-gray-400">
                Account Holder
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-800">
                {masked.holder_masked || "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">
                Account Number
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-800">
                {masked.account_number_masked || "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">
                IFSC Code
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-800">
                {masked.ifsc_masked || "—"}
              </p>
            </div>

          </div>
        ) : (
          <p className="mt-5 border-t border-gray-100 pt-5 text-sm text-amber-700">
            {bankError || "Bank account details unavailable."}
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">

          <div className="flex gap-5">
            {["Transactions", "Payouts"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 pb-2 text-sm font-semibold transition ${
                  activeTab === tab
                    ? "border-red-500 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "Transactions" && (
            <button
              onClick={exportTransactions}
              disabled={!orders.length}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={15} />
              Export CSV
            </button>
          )}
        </div>

        {activeTab === "Transactions" ? (
          <>
            {/* Search and filters */}
            <div className="flex flex-col gap-3 p-5 sm:flex-row">

              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search order or customer..."
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-400 sm:w-48"
              >
                <option value="All">All Payments</option>
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="UNPAID">Unpaid</option>
                <option value="FAILED">Failed</option>
                <option value="PARTIALLY_REFUNDED">
                  Partially Refunded
                </option>
                <option value="REFUNDED">Refunded</option>
              </select>

            </div>

            {error && (
              <div className="mx-5 mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">

                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Payment Method</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-gray-400">
                        Loading payment records...
                      </td>
                    </tr>
                  ) : orders.length > 0 ? (
                    orders.map((order) => (
                      <tr
                        key={order.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-800">
                            {order.order_number}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {order.suborder_number}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {order.customer_display_name || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(order.created_at)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-2 text-sm text-gray-600">
                            <CreditCard size={15} />
                            {order.payment_method || "—"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                          {formatMoney(
                            order.grand_total,
                            order.currency || "INR"
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              paymentStyles[order.payment_status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {(order.payment_status || "UNKNOWN").replaceAll(
                              "_",
                              " "
                            )}
                          </span>
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-12 text-center text-sm text-gray-500"
                      >
                        No payment records found.
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">

              <p className="text-xs text-gray-500">
                Showing {orders.length} of {count} records
              </p>

              <div className="flex items-center gap-3">
                <button
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-xs text-gray-500">
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 disabled:opacity-40"
                >
                  Next
                </button>
              </div>

            </div>
          </>
        ) : (
          <div className="p-8 text-center">

            <FileText
              size={35}
              className="mx-auto mb-3 text-gray-300"
            />

            <h3 className="font-semibold text-gray-800">
              Payout History Unavailable
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Seller payout history, settlement batches, transfer
              references and payout initiation APIs are not available
              in the current backend contract.
            </p>

            <p className="mt-4 text-xs font-semibold text-amber-700">
              Backend financial module required
            </p>

          </div>
        )}

      </div>

    </div>
  );
}
