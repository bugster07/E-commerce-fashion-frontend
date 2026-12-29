"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "../../../../lib/api";
import {
  ArrowLeft,
  Package,
  User,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Printer,
  Phone,
  Mail,
  CalendarDays,
  IndianRupee,
} from "lucide-react";

const titleCase = (v) =>
  String(v || "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());

const stepByStatus = {
  PENDING: 0,
  CONFIRMED: 0,
  PROCESSING: 1,
  PACKED: 1,
  SHIPPED: 2,
  DELIVERED: 3,
};

const timelineSteps = [
  { label: "Order Placed", description: "Customer placed the order." },
  { label: "Processing", description: "Order is being prepared." },
  { label: "Shipped", description: "Order has been dispatched." },
  { label: "Delivered", description: "Order delivered successfully." },
];

function SectionCard({ title, icon: Icon, children }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
        <Icon size={18} className="text-red-500" />
        <h2 className="font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export default function SellerOrderDetailsPage() {
  const params = useParams();
  const orderId = params.id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [action, setAction] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    apiRequest(`vendor/orders/${orderId}/`)
      .then((data) => active && setOrder(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading || !order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Package size={45} className="text-gray-300" />
        <h2 className="mt-4 text-xl font-bold text-gray-800">
          {loading ? "Loading order..." : "Could not load order"}
        </h2>
        {!loading && <p className="mt-2 text-sm text-gray-500">{error}</p>}
        <Link
          href="/seller/orders"
          className="mt-5 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: order.currency,
    }).format(Number(value));

  const address = order.shipping_address || {};
  const canCancel = order.allowed_actions.includes("cancel");
  const currentStep = stepByStatus[order.status] ?? 0;
  const discount =
    Number(order.discount_total) + Number(order.coupon_discount_total);

  const handleStatusUpdate = async () => {
    setError("");
    setMessage("");
    if (!reason.trim()) {
      setError("Enter a cancellation reason.");
      return;
    }

    setSaving(true);
    try {
      const updated = await apiRequest(`vendor/orders/${orderId}/cancel/`, {
        method: "POST",
        body: { reason: reason.trim() },
      });
      setOrder(updated);
      setAction("");
      setReason("");
      setMessage("Order cancelled.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/seller/orders"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-500"
          >
            <ArrowLeft size={16} />
            Back to Orders
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Order #{order.suborder_number}
          </h1>

          <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <CalendarDays size={15} />
            Placed on{" "}
            {new Date(order.order_date).toLocaleDateString("en-IN", {
              dateStyle: "long",
              timeZone: "Asia/Kolkata",
            })}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <Printer size={16} />
          Print Order
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Status and Update */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <p className="text-sm text-gray-500">Current Order Status</p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">
              {titleCase(order.status)}
            </span>
            <span className="text-sm text-gray-400">
              Payment: {titleCase(order.payment_status)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Update Order Status
          </label>

          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            disabled={!canCancel || saving}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
          >
            <option value="">
              {canCancel ? titleCase(order.status) : "No actions available"}
            </option>
            {canCancel && <option value="CANCELLED">Cancelled</option>}
          </select>

          {action === "CANCELLED" && (
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              placeholder="Cancellation reason"
              className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400"
            />
          )}

          <button
            onClick={handleStatusUpdate}
            disabled={action !== "CANCELLED" || saving}
            className="disabled:opacity-50 mt-3 w-full rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            {saving ? "Updating..." : "Update Status"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 xl:col-span-2">
          {/* Products */}
          <SectionCard title="Ordered Products" icon={Package}>
            <div className="space-y-5">
              {order.items.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-5 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {product.product_name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {Object.values(product.variant_attributes || {}).join(" / ")}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      SKU: {product.seller_sku}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-8 sm:justify-end">
                    <p className="text-sm text-gray-500">
                      Qty: {product.quantity}
                    </p>
                    <p className="font-semibold text-gray-900">
                      {money(product.line_total)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="mt-6 space-y-3 border-t border-gray-100 pt-5">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>{money(order.subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping</span>
                <span>
                  {Number(order.shipping_charge) === 0
                    ? "Free"
                    : money(order.shipping_charge)}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Discount</span>
                <span>
                  -{money(discount)}
                </span>
              </div>

              {[
                ["Tax", order.tax_total],
                ["Shipping tax", order.shipping_tax],
                ["Shipping discount", order.shipping_discount],
                ["COD fee", order.cod_fee],
                ["COD tax", order.cod_tax],
              ]
                .filter(([, value]) => Number(value) > 0)
                .map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between text-sm text-gray-500"
                  >
                    <span>{label}</span>
                    <span>{money(value)}</span>
                  </div>
                ))}

              <div className="flex justify-between border-t border-gray-100 pt-4 text-base font-bold text-gray-900">
                <span>Total Amount</span>
                <span>{money(order.grand_total)}</span>
              </div>
            </div>
          </SectionCard>

          {/* Timeline */}
          <SectionCard title="Order Timeline" icon={Truck}>
            <div className="space-y-6">
              {timelineSteps.map((step, index) => {
                const completed =
                  !["CANCELLED", "EXPIRED"].includes(order.status) &&
                  currentStep >= index;

                return (
                  <div key={step.label} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${
                          completed
                            ? "bg-green-100 text-green-600"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {completed ? (
                          <CheckCircle size={18} />
                        ) : (
                          <Clock size={18} />
                        )}
                      </div>

                      {index !== timelineSteps.length - 1 && (
                        <div
                          className={`mt-1 h-8 w-0.5 ${
                            completed ? "bg-green-300" : "bg-gray-200"
                          }`}
                        />
                      )}
                    </div>

                    <div className="pt-1">
                      <h3
                        className={`text-sm font-semibold ${
                          completed ? "text-gray-900" : "text-gray-400"
                        }`}
                      >
                        {step.label}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}

              {order.status === "CANCELLED" && (
                <div className="flex items-center gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  <XCircle size={18} />
                  This order has been cancelled.
                </div>
              )}
            </div>
          </SectionCard>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Customer */}
          <SectionCard title="Customer Details" icon={User}>
            <h3 className="font-semibold text-gray-900">
              {order.customer_display_name}
            </h3>

            <div className="mt-4 space-y-3">
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Mail size={15} />
                Email not provided
              </p>

              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Phone size={15} />
                {address.phone}
              </p>
            </div>
          </SectionCard>

          {/* Shipping Address */}
          <SectionCard title="Shipping Address" icon={MapPin}>
            <h3 className="font-semibold text-gray-900">
              {address.full_name}
            </h3>

            <div className="mt-3 space-y-1 text-sm leading-6 text-gray-500">
              <p>{address.address_line_1}</p>
              <p>{address.address_line_2}</p>
              <p>{address.city}, {address.state}</p>
              <p>PIN: {address.postal_code}</p>
            </div>
          </SectionCard>

          {/* Payment */}
          <SectionCard title="Payment Information" icon={CreditCard}>
            <div className="space-y-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-500">Payment Status</span>
                <span
                  className={`font-semibold ${
                    order.payment_status === "PAID"
                      ? "text-green-600"
                      : "text-amber-600"
                  }`}
                >
                  {titleCase(order.payment_status)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-500">Payment Method</span>
                <span className="font-medium text-gray-800">
                  {titleCase(order.payment_method)}
                </span>
              </div>

              <div className="flex justify-between gap-3 border-t border-gray-100 pt-4 text-sm">
                <span className="text-gray-500">Order Total</span>
                <span className="font-bold text-gray-900">
                  {money(order.grand_total)}
                </span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}