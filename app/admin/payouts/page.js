
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  IndianRupee,
  Download,
  Building2,
  MoreHorizontal,
  RefreshCw,
  Eye,
  X,
  AlertCircle,
  RotateCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const LIST_API = "/admin/payments/marketplace/";

const DETAIL_API = (id) =>
  `/admin/payments/marketplace/${id}/`;

const statusStyles = {
  PENDING: "bg-orange-50 text-orange-700",
  AUTHORIZED: "bg-blue-50 text-blue-700",
  CAPTURED: "bg-green-50 text-green-700",
  FAILED: "bg-red-50 text-red-600",
  EXPIRED: "bg-gray-100 text-gray-600",
  CANCELLED: "bg-gray-100 text-gray-600",
  PARTIALLY_REFUNDED: "bg-amber-50 text-amber-700",
  REFUNDED: "bg-purple-50 text-purple-700",
};

const formatCurrency = (amount, currency = "INR") => {
  const value = Number(amount ?? 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatStatus = (status = "") =>
  String(status)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const getErrorMessage = (error) => {
  if (typeof error === "string") return error;

  return (
    error?.detail ||
    error?.message ||
    error?.error ||
    "Something went wrong. Please try again."
  );
};

function StatusBadge({ status }) {
  const normalized = String(status || "").toUpperCase();

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
        statusStyles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {formatStatus(normalized) || "Unknown"}
    </span>
  );
}

function MetricCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-gray-900">
        {value}
      </h2>

      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="break-all text-sm font-medium text-gray-800 sm:text-right">
        {value ?? "—"}
      </span>
    </div>
  );
}

function PaymentDetailsModal({ payment, loading, onClose }) {
  if (!payment && !loading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Payment Details
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Marketplace payment information
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-gray-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading payment details...
          </div>
        ) : payment ? (
          <div className="space-y-5 p-5">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Payment Amount</p>

              <h3 className="mt-2 text-2xl font-bold text-gray-900">
                {formatCurrency(payment.amount, payment.currency)}
              </h3>

              <div className="mt-3">
                <StatusBadge status={payment.status} />
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Transaction Information
              </h3>

              <DetailRow label="Payment ID" value={payment.id} />
              <DetailRow label="Order ID" value={payment.order_id} />
              <DetailRow label="Order Number" value={payment.order_number} />
              <DetailRow label="Payment Method" value={payment.method} />
              <DetailRow label="Currency" value={payment.currency} />
              <DetailRow label="Gateway" value={payment.gateway} />
              <DetailRow label="Gateway Mode" value={payment.gateway_mode} />
              <DetailRow
                label="Gateway Order ID"
                value={payment.gateway_order_id}
              />
              <DetailRow
                label="Gateway Order State"
                value={payment.gateway_order_state}
              />
              <DetailRow
                label="Created At"
                value={formatDate(payment.created_at)}
              />
              <DetailRow
                label="Expires At"
                value={formatDate(payment.expires_at)}
              />
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Payment Breakdown
              </h3>

              <DetailRow
                label="Total Amount"
                value={formatCurrency(payment.amount, payment.currency)}
              />
              <DetailRow
                label="Captured Amount"
                value={formatCurrency(
                  payment.captured_amount,
                  payment.currency
                )}
              />
              <DetailRow
                label="Refunded Amount"
                value={formatCurrency(
                  payment.refunded_amount,
                  payment.currency
                )}
              />
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Order Information
              </h3>

              <DetailRow
                label="Order Status"
                value={payment.order_status}
              />
              <DetailRow
                label="Order Payment Status"
                value={payment.order_payment_status}
              />
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Reconciliation
              </h3>

              <DetailRow
                label="Reconciliation Required"
                value={payment.reconciliation_required ? "Yes" : "No"}
              />
              <DetailRow
                label="Reconciliation Reason"
                value={payment.reconciliation_reason}
              />
              <DetailRow
                label="Last Reconciled At"
                value={formatDate(payment.last_reconciled_at)}
              />
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-gray-900">
                Payment Attempts
              </h3>

              {Array.isArray(payment.attempts) &&
              payment.attempts.length > 0 ? (
                <div className="space-y-2">
                  {payment.attempts.map((attempt, index) => (
                    <div
                      key={attempt.id || index}
                      className="rounded-xl border border-gray-100 bg-gray-50 p-3"
                    >
                      <p className="text-sm font-medium text-gray-800">
                        Attempt {index + 1}
                      </p>

                      <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs text-gray-500">
                        {JSON.stringify(attempt, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                  No payment attempts available.
                </p>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function PayoutsPage() {
  const [payments, setPayments] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const loadPayments = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiRequest(LIST_API);

      const records = Array.isArray(response)
        ? response
        : Array.isArray(response?.results)
          ? response.results
          : [];

      setPayments(records);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const counts = useMemo(() => {
    return {
      all: payments.length,
      pending: payments.filter(
        (p) => p.status === "PENDING"
      ).length,
      authorized: payments.filter(
        (p) => p.status === "AUTHORIZED"
      ).length,
      captured: payments.filter(
        (p) => p.status === "CAPTURED"
      ).length,
      failed: payments.filter((p) =>
        ["FAILED", "EXPIRED", "CANCELLED"].includes(p.status)
      ).length,
    };
  }, [payments]);

  const totals = useMemo(() => {
    const sum = (field, records = payments) =>
      records.reduce(
        (total, payment) => total + Number(payment[field] || 0),
        0
      );

    return {
      all: sum("amount"),
      captured: sum("captured_amount"),
      refunded: sum("refunded_amount"),
      pending: sum(
        "amount",
        payments.filter((p) =>
          ["PENDING", "AUTHORIZED"].includes(p.status)
        )
      ),
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Pending" &&
          payment.status === "PENDING") ||
        (activeTab === "Authorized" &&
          payment.status === "AUTHORIZED") ||
        (activeTab === "Captured" &&
          payment.status === "CAPTURED") ||
        (activeTab === "Failed" &&
          ["FAILED", "EXPIRED", "CANCELLED"].includes(payment.status));

      const matchesSearch =
        !term ||
        [
          payment.id,
          payment.order_id,
          payment.order_number,
          payment.method,
          payment.gateway,
          payment.status,
        ].some((value) =>
          String(value || "").toLowerCase().includes(term)
        );

      return matchesTab && matchesSearch;
    });
  }, [payments, activeTab, search]);

  const openPaymentDetails = async (paymentId) => {
    try {
      setSelectedPayment(null);
      setDetailError("");
      setDetailLoading(true);

      const response = await apiRequest(DETAIL_API(paymentId));

      setSelectedPayment(response);
    } catch (err) {
      setDetailError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedPayment(null);
    setDetailError("");
    setDetailLoading(false);
  };

  const exportPayments = () => {
    if (!filteredPayments.length) return;

    const headers = [
      "Payment ID",
      "Order ID",
      "Order Number",
      "Amount",
      "Currency",
      "Captured Amount",
      "Refunded Amount",
      "Payment Method",
      "Status",
      "Gateway",
      "Created At",
    ];

    const rows = filteredPayments.map((p) => [
      p.id,
      p.order_id,
      p.order_number,
      p.amount,
      p.currency,
      p.captured_amount,
      p.refunded_amount,
      p.method,
      p.status,
      p.gateway,
      p.created_at,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "marketplace-payments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Payments",
      value: formatCurrency(totals.all),
      icon: Wallet,
      color: "bg-red-50 text-red-600",
      subtitle: `${counts.all} payment records loaded`,
    },
    {
      title: "Captured Amount",
      value: formatCurrency(totals.captured),
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      subtitle: `${counts.captured} captured payments`,
    },
    {
      title: "Pending Payments",
      value: formatCurrency(totals.pending),
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
      subtitle: `${counts.pending + counts.authorized} pending or authorized`,
    },
    {
      title: "Failed Payments",
      value: counts.failed,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
      subtitle: "Failed, expired or cancelled",
    },
  ];

  const tabs = [
    "All",
    "Pending",
    "Authorized",
    "Captured",
    "Failed",
  ];

  const tabCount = {
    All: counts.all,
    Pending: counts.pending,
    Authorized: counts.authorized,
    Captured: counts.captured,
    Failed: counts.failed,
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Marketplace Payments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor customer payment transactions and reconciliation. This page does not represent seller payouts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadPayments(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportPayments}
            disabled={!filteredPayments.length}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export Payments
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Unable to load marketplace payments</p>
            <p className="mt-1">{error}</p>
          </div>

          <button
            onClick={() => loadPayments(true)}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Payment Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-green-100 bg-green-50/50 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-3 text-green-600 shadow-sm">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Captured Amount
              </p>

              <h3 className="mt-1 text-xl font-bold text-gray-900">
                {formatCurrency(totals.captured)}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-3 text-orange-600 shadow-sm">
              <RotateCw size={22} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Refunded Amount
              </p>

              <h3 className="mt-1 text-xl font-bold text-gray-900">
                {formatCurrency(totals.refunded)}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Marketplace Payment History
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            View payment records, transaction status and gateway details.
          </p>

          {/* Search */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search payment ID or order..."
                className="w-full text-sm text-gray-700 outline-none"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab}

                <span className="ml-2 text-xs text-gray-400">
                  {tabCount[tab]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Payment ID</th>
                <th className="px-6 py-4 font-medium">Order</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Payment Method</th>
                <th className="px-6 py-4 font-medium">Gateway</th>
                <th className="px-6 py-4 font-medium">Created At</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
                      <RefreshCw size={18} className="animate-spin" />
                      Loading payment records...
                    </div>
                  </td>
                </tr>
              ) : filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <p className="max-w-[180px] truncate text-sm font-semibold text-gray-800">
                        {payment.id}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-gray-800">
                        {payment.order_number || "—"}
                      </p>

                      <p className="mt-1 max-w-[150px] truncate text-xs text-gray-400">
                        {payment.order_id || "—"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm font-bold text-gray-900">
                      {formatCurrency(payment.amount, payment.currency)}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      <span className="flex items-center gap-2">
                        <Building2 size={15} className="text-gray-400" />
                        {payment.method || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {payment.gateway || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(payment.created_at)}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={payment.status} />
                    </td>

                    <td className="px-6 py-4">
                      <button
                        title="View payment details"
                        onClick={() => openPaymentDetails(payment.id)}
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    {error
                      ? "Payment records could not be loaded."
                      : "No payment records found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredPayments.length} of {payments.length} loaded payments
          </p>

          <p className="text-xs text-gray-400">
            Live API data
          </p>
        </div>
      </div>

      {/* Detail Modal */}
      {(selectedPayment || detailLoading || detailError) && (
        <PaymentDetailsModal
          payment={selectedPayment}
          loading={detailLoading}
          onClose={closeDetails}
        />
      )}

      {detailError && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border border-red-100 bg-white p-4 shadow-xl">
          <div className="flex items-start gap-3">
            <AlertCircle className="shrink-0 text-red-500" size={20} />

            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">
                Unable to load payment details
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {detailError}
              </p>
            </div>

            <button onClick={closeDetails}>
              <X size={17} className="text-gray-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
