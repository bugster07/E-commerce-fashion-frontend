"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  UserRound,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock3,
  Printer,
  Phone,
  Mail,
  IndianRupee,
  RefreshCw,
  AlertCircle,
  FileText,
  X,
  Check,
  Ban,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

function InfoCard({ title, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
          <Icon size={20} />
        </div>
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

const statusColors = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  PROCESSING: "bg-indigo-50 text-indigo-700",
  PACKED: "bg-purple-50 text-purple-700",
  SHIPPED: "bg-sky-50 text-sky-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
  EXPIRED: "bg-gray-100 text-gray-600",
};

const paymentColors = {
  UNPAID: "bg-amber-50 text-amber-700",
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-green-50 text-green-700",
  FAILED: "bg-red-50 text-red-700",
  PARTIALLY_REFUNDED: "bg-orange-50 text-orange-700",
  REFUNDED: "bg-gray-100 text-gray-600",
};

const formatPrice = (value, currency = "INR") => {
  const amount = Number(value || 0);

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const humanize = (value) => {
  if (!value) return "Not available";

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const ORDER_ACTIONS = {
  PENDING: [
    {
      key: "confirm",
      label: "Confirm Order",
      endpoint: "confirm",
      description: "Confirm this order.",
      className: "bg-red-600 text-white hover:bg-red-700",
    },
  ],
  CONFIRMED: [
    {
      key: "process",
      label: "Start Processing",
      endpoint: "process",
      description: "Move this order into processing.",
      className: "bg-indigo-600 text-white hover:bg-indigo-700",
    },
  ],
  PROCESSING: [
    {
      key: "pack",
      label: "Mark as Packed",
      endpoint: "pack",
      description: "Mark the order as packed.",
      className: "bg-purple-600 text-white hover:bg-purple-700",
    },
  ],
  PACKED: [
    {
      key: "ship",
      label: "Mark as Shipped",
      endpoint: "ship",
      description: "Mark the order as shipped.",
      className: "bg-sky-600 text-white hover:bg-sky-700",
    },
  ],
  SHIPPED: [
    {
      key: "deliver",
      label: "Mark as Delivered",
      endpoint: "deliver",
      description: "Mark the order as delivered.",
      className: "bg-green-600 text-white hover:bg-green-700",
    },
  ],
};

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params?.id;

  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  // Fetch order details.
  const fetchOrderDetails = useCallback(
    async ({ showLoader = true } = {}) => {
      if (!orderId) return;

      if (showLoader) setLoading(true);
      setError("");

      try {
        const data = await apiRequest(`/orders/admin/${orderId}/`, {
          method: "GET",
          authenticated: true,
        });

        setOrder(data?.data ?? data);
      } catch (err) {
        console.error("Order details error:", err);
        setError(err?.message || "Unable to load order details.");
        setOrder(null);
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [orderId]
  );

  // Fetch order history.
  const fetchOrderHistory = useCallback(async () => {
    if (!orderId) return;

    setHistoryLoading(true);

    try {
      const data = await apiRequest(
        `/orders/admin/${orderId}/history/`,
        {
          method: "GET",
          authenticated: true,
        }
      );

      setHistory(getList(data?.data ?? data));
    } catch (err) {
      console.error("Order history error:", err);
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderDetails({ showLoader: true });
    fetchOrderHistory();
  }, [fetchOrderDetails, fetchOrderHistory]);

  // Refresh details and timeline after a successful status update.
  const refreshOrder = async () => {
    await Promise.all([
      fetchOrderDetails({ showLoader: false }),
      fetchOrderHistory(),
    ]);
  };

  // Perform documented order status actions.
  const handleOrderAction = async (action) => {
    if (!orderId || !action?.endpoint || actionLoading) return;

    const confirmed = window.confirm(
      `Are you sure you want to ${action.description.toLowerCase()}`
    );

    if (!confirmed) return;

    setActionLoading(action.key);
    setActionMessage("");
    setActionError("");

    try {
      await apiRequest(
        `/orders/admin/${orderId}/${action.endpoint}/`,
        {
          method: "POST",
          authenticated: true,
        }
      );

      setActionMessage(`${action.label} successful.`);
      await refreshOrder();
    } catch (err) {
      console.error(`Order ${action.key} action error:`, err);
      setActionError(
        err?.message || `Unable to ${action.label.toLowerCase()}.`
      );
    } finally {
      setActionLoading("");
    }
  };

  // Cancel order with the documented reason payload.
  const handleCancelOrder = async (event) => {
    event.preventDefault();

    const reason = cancelReason.trim();

    if (!reason) {
      setActionError("Please enter a cancellation reason.");
      return;
    }

    if (!orderId || actionLoading) return;

    setActionLoading("cancel");
    setActionMessage("");
    setActionError("");

    try {
      await apiRequest(`/orders/admin/${orderId}/cancel/`, {
        method: "POST",
        authenticated: true,
        body: {
          reason,
        },
      });

      setCancelModalOpen(false);
      setCancelReason("");
      setActionMessage("Order cancelled successfully.");

      await refreshOrder();
    } catch (err) {
      console.error("Cancel order error:", err);
      setActionError(
        err?.message || "Unable to cancel this order."
      );
    } finally {
      setActionLoading("");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const currency = order?.currency || "INR";
  const financials = order?.financials || {};
  const items = Array.isArray(order?.items) ? order.items : [];
  const address = order?.shipping_address || null;

  const timeline = history.map((event, index) => ({
    id: `${event.created_at}-${index}`,
    title: event.new_status
      ? humanize(event.new_status)
      : "Order Updated",
    description:
      event.reason ||
      (event.previous_status
        ? `${humanize(event.previous_status)} → ${humanize(
            event.new_status
          )}`
        : "Order status recorded"),
    date: event.created_at,
    actor: event.changed_by_id,
  }));

  const availableActions = ORDER_ACTIONS[order?.status] || [];

  // Cancellation is offered for pending orders and unpaid COD orders
  // that have been confirmed but not processed.
  const canCancel =
    order?.status === "PENDING" ||
    (order?.status === "CONFIRMED" &&
      String(order?.payment_method || "").toUpperCase() === "COD" &&
      String(order?.payment_status || "").toUpperCase() === "UNPAID");

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-red-600"
            size={30}
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-5">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={17} />
          Back to Orders
        </Link>

        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle
            className="mx-auto text-red-500"
            size={35}
          />
          <h2 className="mt-3 text-lg font-bold text-gray-900">
            Unable to load order
          </h2>
          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            type="button"
            onClick={() => {
              fetchOrderDetails({ showLoader: true });
              fetchOrderHistory();
            }}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600"
          >
            <ArrowLeft size={17} />
            Back to Orders
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Order #{order.order_number || order.id}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Placed on {formatDate(order.placed_at)}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <Printer size={17} />
          Print
        </button>
      </div>

      {/* Status Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm text-gray-500">
            Current Order Status
          </p>

          <span
            className={`mt-2 inline-flex rounded-full px-4 py-2 text-sm font-bold ${
              statusColors[order.status] ||
              "bg-gray-100 text-gray-700"
            }`}
          >
            {humanize(order.status)}
          </span>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-sm text-gray-500">Order Total</p>

          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {formatPrice(order.grand_total, currency)}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Payment: {humanize(order.payment_status)}
          </p>
        </div>
      </section>

      {/* Order Actions */}
      {(availableActions.length > 0 || canCancel) && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-bold text-gray-900">
              Order Actions
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update the order status using the available actions.
            </p>
          </div>

          {actionMessage && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 size={18} />
              {actionMessage}
            </div>
          )}

          {actionError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{actionError}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {availableActions.map((action) => (
              <button
                key={action.key}
                type="button"
                disabled={Boolean(actionLoading)}
                onClick={() => handleOrderAction(action)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${action.className}`}
              >
                {actionLoading === action.key ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {actionLoading === action.key
                  ? "Updating..."
                  : action.label}
              </button>
            ))}

            {canCancel && (
              <button
                type="button"
                disabled={Boolean(actionLoading)}
                onClick={() => {
                  setActionError("");
                  setCancelModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Ban size={16} />
                Cancel Order
              </button>
            )}
          </div>

          <p className="mt-3 text-xs text-gray-400">
            Actions are subject to your account permissions and backend
            order-status rules.
          </p>
        </section>
      )}

      {actionMessage && availableActions.length === 0 && !canCancel && (
        <div className="flex items-center gap-2 rounded-xl border border-green-100 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {actionMessage}
        </div>
      )}

      {actionError && availableActions.length === 0 && !canCancel && (
        <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {actionError}
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {/* Products */}
          <InfoCard title="Ordered Products" icon={Package}>
            {items.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left">
                  <thead className="border-b border-gray-100 text-xs uppercase text-gray-400">
                    <tr>
                      <th className="pb-3 font-semibold">Product</th>
                      <th className="pb-3 font-semibold">Price</th>
                      <th className="pb-3 font-semibold">Qty</th>
                      <th className="pb-3 text-right font-semibold">
                        Total
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {items.map((item, index) => {
                      const price = Number(
                        item.unit_selling_price || 0
                      );
                      const quantity = Number(item.quantity || 0);

                      const attributes =
                        item.variant_attributes &&
                        typeof item.variant_attributes === "object"
                          ? Object.entries(item.variant_attributes)
                              .map(
                                ([key, value]) =>
                                  `${humanize(key)}: ${value}`
                              )
                              .join(" · ")
                          : "";

                      return (
                        <tr key={item.id || index}>
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              {item.product_image && (
                                <img
                                  src={item.product_image}
                                  alt={item.product_name || "Product"}
                                  className="h-12 w-12 rounded-lg border border-gray-100 object-cover"
                                />
                              )}

                              <div>
                                <p className="text-sm font-semibold text-gray-900">
                                  {item.product_name || "Product"}
                                </p>

                                {attributes && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    {attributes}
                                  </p>
                                )}

                                <p className="mt-1 text-xs text-gray-400">
                                  SKU:{" "}
                                  {item.variant_sku ||
                                    item.product_sku ||
                                    "—"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 text-sm text-gray-600">
                            {formatPrice(price, currency)}
                          </td>

                          <td className="py-4 text-sm text-gray-600">
                            {quantity}
                          </td>

                          <td className="py-4 text-right text-sm font-semibold text-gray-900">
                            {formatPrice(price * quantity, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-gray-500">
                No product items found for this order.
              </p>
            )}

            {/* Financial Summary */}
            <div className="ml-auto mt-5 max-w-xs space-y-3 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-sm text-gray-500">
                Subtotal
                <span className="font-medium text-gray-800">
                  {formatPrice(financials.subtotal, currency)}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                Discount
                <span className="font-medium text-green-600">
                  -{formatPrice(financials.discount_total, currency)}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                Tax
                <span className="font-medium text-gray-800">
                  {formatPrice(financials.tax_total, currency)}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                Shipping
                <span className="font-medium text-gray-800">
                  {formatPrice(financials.shipping_charge, currency)}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                Shipping Discount
                <span className="font-medium text-green-600">
                  -{formatPrice(
                    financials.shipping_discount,
                    currency
                  )}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                COD Fee
                <span className="font-medium text-gray-800">
                  {formatPrice(financials.cod_fee, currency)}
                </span>
              </div>

              <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-bold text-gray-900">
                Total
                <span>
                  {formatPrice(
                    financials.grand_total ?? order.grand_total,
                    currency
                  )}
                </span>
              </div>
            </div>
          </InfoCard>

          {/* Timeline */}
          <InfoCard title="Order Timeline" icon={Clock3}>
            {historyLoading ? (
              <div className="flex items-center gap-2 py-4 text-sm text-gray-500">
                <RefreshCw size={16} className="animate-spin" />
                Loading order history...
              </div>
            ) : timeline.length > 0 ? (
              <div className="space-y-6">
                {timeline.map((event, index) => (
                  <div key={event.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                        <CheckCircle2 size={19} />
                      </div>

                      {index !== timeline.length - 1 && (
                        <div className="mt-2 h-9 w-0.5 bg-gray-200" />
                      )}
                    </div>

                    <div className="pb-3">
                      <p className="text-sm font-bold text-gray-900">
                        {event.title}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {event.description}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        {formatDate(event.date)}
                      </p>

                      {event.actor && (
                        <p className="mt-1 text-xs text-gray-400">
                          Updated by Admin ID: {event.actor}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-4 text-sm text-gray-500">
                No order history events are available.
                <p className="mt-2 text-xs text-gray-400">
                  Order placed: {formatDate(order.placed_at)}
                </p>
              </div>
            )}
          </InfoCard>

          {/* Customer Note */}
          {order.customer_note && (
            <InfoCard title="Customer Instructions" icon={FileText}>
              <p className="text-sm leading-6 text-gray-600">
                {order.customer_note}
              </p>
            </InfoCard>
          )}

          {/* Cancellation Reason */}
          {order.cancellation_reason && (
            <InfoCard
              title="Cancellation Information"
              icon={AlertCircle}
            >
              <p className="text-sm text-gray-600">
                {order.cancellation_reason}
              </p>
            </InfoCard>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Customer */}
          <InfoCard title="Customer Information" icon={UserRound}>
            <h3 className="font-bold text-gray-900">
              {address?.full_name || "Customer"}
            </h3>

            <div className="mt-4 space-y-3">
              <p className="flex items-center gap-3 break-all text-sm text-gray-600">
                <Mail size={17} className="shrink-0 text-gray-400" />
                {order.customer_email || "Email not available"}
              </p>

              {address?.phone && (
                <p className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone size={17} className="shrink-0 text-gray-400" />
                  {address.phone}
                </p>
              )}

              <p className="text-xs text-gray-400">
                Customer ID: {order.customer_id ?? "—"}
              </p>
            </div>
          </InfoCard>

          {/* Address */}
          <InfoCard title="Shipping Address" icon={MapPin}>
            {address ? (
              <>
                <p className="font-semibold text-gray-900">
                  {address.full_name}
                </p>

                <div className="mt-3 space-y-1 text-sm leading-6 text-gray-500">
                  {address.address_line_1 && (
                    <p>{address.address_line_1}</p>
                  )}
                  {address.address_line_2 && (
                    <p>{address.address_line_2}</p>
                  )}
                  {address.landmark && (
                    <p>Landmark: {address.landmark}</p>
                  )}
                  <p>
                    {[
                      address.city,
                      address.state,
                      address.postal_code,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {address.country && <p>{address.country}</p>}
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">
                Shipping address is not available.
              </p>
            )}
          </InfoCard>

          {/* Billing Address */}
          {order.billing_address && (
            <InfoCard title="Billing Address" icon={MapPin}>
              <p className="font-semibold text-gray-900">
                {order.billing_address.full_name}
              </p>

              <div className="mt-3 space-y-1 text-sm leading-6 text-gray-500">
                {order.billing_address.address_line_1 && (
                  <p>{order.billing_address.address_line_1}</p>
                )}
                {order.billing_address.address_line_2 && (
                  <p>{order.billing_address.address_line_2}</p>
                )}
                <p>
                  {[
                    order.billing_address.city,
                    order.billing_address.state,
                    order.billing_address.postal_code,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {order.billing_address.country && (
                  <p>{order.billing_address.country}</p>
                )}
              </div>
            </InfoCard>
          )}

          {/* Payment */}
          <InfoCard title="Payment Information" icon={CreditCard}>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400">
                  Payment Method
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {humanize(order.payment_method)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Payment Status
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                    paymentColors[order.payment_status] ||
                    "bg-gray-100 text-gray-600"
                  }`}
                >
                  {humanize(order.payment_status)}
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-400">Order Amount</p>
                <p className="mt-1 flex items-center gap-1 text-lg font-bold text-gray-900">
                  {currency === "INR" && (
                    <IndianRupee size={17} />
                  )}
                  {formatPrice(order.grand_total, currency)}
                </p>
              </div>

              {order.payment_expires_at && (
                <div>
                  <p className="text-xs text-gray-400">
                    Payment Expiry
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {formatDate(order.payment_expires_at)}
                  </p>
                </div>
              )}
            </div>
          </InfoCard>

          {/* Delivery */}
          <InfoCard title="Delivery Information" icon={Truck}>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-400">
                  Delivery Status
                </p>
                <p className="mt-1 font-semibold text-gray-900">
                  {humanize(order.status)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Shipping Method
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {order.shipping_method_name || "Not assigned"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Carrier</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {order.carrier_name || "Not assigned"}
                </p>
              </div>

              {(order.estimated_min_days ||
                order.estimated_max_days) && (
                <div>
                  <p className="text-xs text-gray-400">
                    Estimated Delivery
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {order.estimated_min_days ?? "—"} -{" "}
                    {order.estimated_max_days ?? "—"} days
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-400">
                  Confirmed At
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {formatDate(order.confirmed_at)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Delivered At
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {formatDate(order.delivered_at)}
                </p>
              </div>
            </div>
          </InfoCard>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Cancel Order
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter a reason for cancelling this order.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCancelModalOpen(false);
                  setCancelReason("");
                  setActionError("");
                }}
                disabled={Boolean(actionLoading)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close cancellation dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCancelOrder}>
              <label
                htmlFor="cancelReason"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Cancellation Reason
              </label>

              <textarea
                id="cancelReason"
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                rows={4}
                maxLength={500}
                required
                placeholder="Enter the reason for cancellation..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {cancelReason.length}/500
              </p>

              {actionError && (
                <p className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />
                  {actionError}
                </p>
              )}

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={Boolean(actionLoading)}
                  onClick={() => {
                    setCancelModalOpen(false);
                    setCancelReason("");
                    setActionError("");
                  }}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-60"
                >
                  Keep Order
                </button>

                <button
                  type="submit"
                  disabled={
                    Boolean(actionLoading) || !cancelReason.trim()
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {actionLoading === "cancel" && (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  )}
                  {actionLoading === "cancel"
                    ? "Cancelling..."
                    : "Confirm Cancellation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
