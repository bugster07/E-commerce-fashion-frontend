"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  Building2,
  RefreshCw,
  Eye,
  X,
  AlertCircle,
  RotateCw,
  RefreshCcw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const LIST_API = "/admin/payments/marketplace/";
const DETAIL_API = (id) => `/admin/payments/marketplace/${id}/`;
const ATTEMPTS_API = (id) =>
  `/admin/payments/marketplace/${id}/attempts/`;
const RECONCILE_API = (id) =>
  `/admin/payments/marketplace/${id}/reconcile/`;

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

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(Number.isFinite(value) ? value : 0);
  } catch {
    return `${currency || "INR"} ${Number.isFinite(value) ? value : 0}`;
  }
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
    error?.response?.data?.detail ||
    "Something went wrong. Please try again."
  );
};

const unwrapResponse = (response) => response?.data ?? response;

const escapeCSV = (value) =>
  `"${String(value ?? "").replaceAll('"', '""')}"`;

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

      <h2 className="mt-4 text-2xl font-bold text-gray-900">{value}</h2>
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

function PaymentDetailsModal({
  payment,
  attempts,
  attemptsLoading,
  attemptsError,
  onClose,
  onReconcile,
  reconciling,
}) {
  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-5">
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

            <DetailRow label="Order Status" value={payment.order_status} />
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

            {payment.reconciliation_required && (
              <div className="mt-4 rounded-xl border border-orange-100 bg-orange-50 p-4">
                <p className="text-sm font-medium text-orange-800">
                  This payment requires reconciliation.
                </p>
                <p className="mt-1 text-xs text-orange-700">
                  Verify the gateway transaction before running reconciliation.
                </p>

                <button
                  onClick={onReconcile}
                  disabled={reconciling}
                  className="mt-3 flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {reconciling ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <RefreshCcw size={16} />
                  )}
                  Reconcile Payment
                </button>
              </div>
            )}
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-gray-900">
              Payment Attempts
            </h3>

            {attemptsLoading ? (
              <div className="flex items-center gap-2 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                <RefreshCw size={16} className="animate-spin" />
                Loading payment attempts...
              </div>
            ) : attemptsError ? (
              <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                {attemptsError}
              </div>
            ) : attempts.length > 0 ? (
              <div className="space-y-2">
                {attempts.map((attempt, index) => (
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
      </div>
    </div>
  );
}

function ReconcileModal({
  payment,
  onClose,
  onSubmit,
  loading,
  error,
}) {
  const [identifierType, setIdentifierType] = useState("gateway_order_id");
  const [identifier, setIdentifier] = useState("");

  if (!payment) return null;

  const handleSubmit = (event) => {
    event.preventDefault();

    const value = identifier.trim();
    if (!value) return;

    onSubmit(identifierType, value);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Reconcile Payment
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Enter the gateway identifier to reconcile this transaction.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close reconciliation"
          >
            <X size={19} />
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Internal Payment ID</p>
          <p className="mt-1 break-all text-sm font-semibold text-gray-800">
            {payment.id}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Gateway identifier type
            </label>

            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm">
                <input
                  type="radio"
                  name="identifierType"
                  value="gateway_order_id"
                  checked={identifierType === "gateway_order_id"}
                  onChange={() => setIdentifierType("gateway_order_id")}
                />
                Gateway Order ID
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm">
                <input
                  type="radio"
                  name="identifierType"
                  value="payment_id"
                  checked={identifierType === "payment_id"}
                  onChange={() => setIdentifierType("payment_id")}
                />
                Gateway Payment ID
              </label>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              {identifierType === "gateway_order_id"
                ? "Gateway Order ID"
                : "Gateway Payment ID"}
            </label>

            <input
              type="text"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder={
                identifierType === "gateway_order_id"
                  ? "order_..."
                  : "pay_..."
              }
              maxLength={100}
              required
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !identifier.trim()}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && (
                <RefreshCw size={15} className="animate-spin" />
              )}
              Confirm Reconciliation
            </button>
          </div>
        </form>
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

  const [attempts, setAttempts] = useState([]);
  const [attemptsLoading, setAttemptsLoading] = useState(false);
  const [attemptsError, setAttemptsError] = useState("");

  const [reconcilePayment, setReconcilePayment] = useState(null);
  const [reconciling, setReconciling] = useState(false);
  const [reconcileError, setReconcileError] = useState("");

  const [notice, setNotice] = useState("");

  const loadPayments = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await apiRequest(LIST_API, {
        method: "GET",
        authenticated: true,
      });

      const data = unwrapResponse(response);
      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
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
      pending: payments.filter((p) => p.status === "PENDING").length,
      authorized: payments.filter((p) => p.status === "AUTHORIZED").length,
      captured: payments.filter((p) => p.status === "CAPTURED").length,
      failed: payments.filter((p) =>
        ["FAILED", "EXPIRED", "CANCELLED"].includes(p.status)
      ).length,
    };
  }, [payments]);

  // Keep currencies separate; never add different currencies together.
  const totalsByCurrency = useMemo(() => {
    const totals = {};

    payments.forEach((payment) => {
      const currency = payment.currency || "INR";

      if (!totals[currency]) {
        totals[currency] = {
          all: 0,
          captured: 0,
          refunded: 0,
          pending: 0,
        };
      }

      totals[currency].all += Number(payment.amount || 0);
      totals[currency].captured += Number(payment.captured_amount || 0);
      totals[currency].refunded += Number(payment.refunded_amount || 0);

      if (["PENDING", "AUTHORIZED"].includes(payment.status)) {
        totals[currency].pending += Number(payment.amount || 0);
      }
    });

    return totals;
  }, [payments]);

  const formatTotals = (field) => {
    const entries = Object.entries(totalsByCurrency);

    if (!entries.length) return formatCurrency(0);

    return entries
      .map(([currency, totals]) =>
        formatCurrency(totals[field], currency)
      )
      .join(" · ");
  };

  const filteredPayments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Pending" && payment.status === "PENDING") ||
        (activeTab === "Authorized" && payment.status === "AUTHORIZED") ||
        (activeTab === "Captured" && payment.status === "CAPTURED") ||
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
      setAttempts([]);
      setDetailError("");
      setAttemptsError("");
      setDetailLoading(true);
      setAttemptsLoading(true);

      const [detailResult, attemptsResult] = await Promise.allSettled([
        apiRequest(DETAIL_API(paymentId), {
          method: "GET",
          authenticated: true,
        }),
        apiRequest(ATTEMPTS_API(paymentId), {
          method: "GET",
          authenticated: true,
        }),
      ]);

      if (detailResult.status === "fulfilled") {
        setSelectedPayment(unwrapResponse(detailResult.value));
      } else {
        setDetailError(getErrorMessage(detailResult.reason));
      }

      if (attemptsResult.status === "fulfilled") {
        const data = unwrapResponse(attemptsResult.value);
        setAttempts(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.results)
              ? data.results
              : []
        );
      } else {
        setAttemptsError(getErrorMessage(attemptsResult.reason));
      }
    } finally {
      setDetailLoading(false);
      setAttemptsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedPayment(null);
    setAttempts([]);
    setDetailError("");
    setAttemptsError("");
    setDetailLoading(false);
    setAttemptsLoading(false);
  };

  const handleReconcile = async (identifierType, identifier) => {
    if (!reconcilePayment?.id) return;

    try {
      setReconciling(true);
      setReconcileError("");

      // API accepts exactly one gateway identifier.
      const body = {
        [identifierType]: identifier,
      };

      const response = await apiRequest(
        RECONCILE_API(reconcilePayment.id),
        {
          method: "POST",
          authenticated: true,
          body,
        }
      );

      const updatedPayment = unwrapResponse(response);

      setSelectedPayment(updatedPayment);
      setReconcilePayment(null);
      setNotice("Payment reconciliation completed successfully.");

      await loadPayments(true);
    } catch (err) {
      setReconcileError(getErrorMessage(err));
    } finally {
      setReconciling(false);
    }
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

    const rows = filteredPayments.map((payment) => [
      payment.id,
      payment.order_id,
      payment.order_number,
      payment.amount,
      payment.currency,
      payment.captured_amount,
      payment.refunded_amount,
      payment.method,
      payment.status,
      payment.gateway,
      payment.created_at,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "marketplace-payments.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Payments",
      value: formatTotals("all"),
      icon: Wallet,
      color: "bg-red-50 text-red-600",
      subtitle: `${counts.all} payment records loaded`,
    },
    {
      title: "Captured Amount",
      value: formatTotals("captured"),
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      subtitle: `${counts.captured} captured payments`,
    },
    {
      title: "Pending Payments",
      value: formatTotals("pending"),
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

  const tabs = ["All", "Pending", "Authorized", "Captured", "Failed"];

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
            Monitor customer payment transactions and reconciliation. This page
            does not represent seller payouts.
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

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          <span>{notice}</span>
          <button
            onClick={() => setNotice("")}
            className="rounded p-1 hover:bg-green-100"
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Unable to load marketplace payments
            </p>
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
              <p className="text-sm text-gray-500">Captured Amount</p>
              <h3 className="mt-1 text-xl font-bold text-gray-900">
                {formatTotals("captured")}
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
              <p className="text-sm text-gray-500">Refunded Amount</p>
              <h3 className="mt-1 text-xl font-bold text-gray-900">
                {formatTotals("refunded")}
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
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search payment ID or order..."
                maxLength={100}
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
            Showing {filteredPayments.length} of {payments.length} loaded
            payments
          </p>

          <p className="text-xs text-gray-400">Live API data</p>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedPayment && (
        <PaymentDetailsModal
          payment={selectedPayment}
          attempts={attempts}
          attemptsLoading={attemptsLoading}
          attemptsError={attemptsError}
          onClose={closeDetails}
          onReconcile={() => {
            setReconcileError("");
            setReconcilePayment(selectedPayment);
          }}
          reconciling={reconciling}
        />
      )}

      {detailLoading && !selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-5 text-sm text-gray-600 shadow-xl">
            <RefreshCw size={18} className="animate-spin" />
            Loading payment details...
            <button
              onClick={closeDetails}
              className="ml-2 rounded-lg p-1 hover:bg-gray-100"
              aria-label="Close"
            >
              <X size={17} />
            </button>
          </div>
        </div>
      )}

      {detailError && !selectedPayment && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border border-red-100 bg-white p-4 shadow-xl">
          <div className="flex items-start gap-3">
            <AlertCircle className="shrink-0 text-red-500" size={20} />

            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">
                Unable to load payment details
              </p>
              <p className="mt-1 text-xs text-gray-500">{detailError}</p>
            </div>

            <button onClick={closeDetails} aria-label="Close error">
              <X size={17} className="text-gray-400" />
            </button>
          </div>
        </div>
      )}

      {/* Reconciliation Modal */}
      {reconcilePayment && (
        <ReconcileModal
          payment={reconcilePayment}
          onClose={() => {
            if (!reconciling) {
              setReconcilePayment(null);
              setReconcileError("");
            }
          }}
          onSubmit={handleReconcile}
          loading={reconciling}
          error={reconcileError}
        />
      )}
    </div>
  );
}