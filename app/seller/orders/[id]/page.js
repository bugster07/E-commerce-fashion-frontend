
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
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

const sampleOrders = {
  "STY-1024": {
    id: "STY-1024",
    date: "26 December 2026",
    status: "Processing",
    payment: "Paid",
    paymentMethod: "UPI",
    customer: {
      name: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "+91 98765 43210",
    },
    address: {
      name: "Aarav Sharma",
      line1: "House No. 24, Civil Lines",
      line2: "Near City Mall",
      city: "Jhansi",
      state: "Uttar Pradesh",
      pincode: "284001",
    },
    products: [
      {
        id: 1,
        name: "Oversized Essential T-Shirt",
        variant: "Black / XL",
        sku: "STY-TSH-001",
        price: 1299,
        quantity: 1,
      },
      {
        id: 2,
        name: "Classic Relaxed Fit Shirt",
        variant: "White / L",
        sku: "STY-SHT-002",
        price: 1200,
        quantity: 1,
      },
    ],
    subtotal: 2499,
    shipping: 0,
    discount: 0,
    total: 2499,
  },

  "STY-1023": {
    id: "STY-1023",
    date: "25 December 2026",
    status: "Shipped",
    payment: "Paid",
    paymentMethod: "Credit Card",
    customer: {
      name: "Priya Verma",
      email: "priya@example.com",
      phone: "+91 98765 12345",
    },
    address: {
      name: "Priya Verma",
      line1: "12, Gomti Nagar",
      line2: "Near City Centre",
      city: "Lucknow",
      state: "Uttar Pradesh",
      pincode: "226010",
    },
    products: [
      {
        id: 1,
        name: "Premium Cotton Hoodie",
        variant: "Grey / M",
        sku: "STY-HOD-001",
        price: 1999,
        quantity: 1,
      },
      {
        id: 2,
        name: "Minimal Graphic Tee",
        variant: "Black / L",
        sku: "STY-TSH-003",
        price: 1300,
        quantity: 2,
      },
    ],
    subtotal: 4599,
    shipping: 0,
    discount: 0,
    total: 4599,
  },
};

const statusOptions = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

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
  const router = useRouter();

  const orderId = decodeURIComponent(params.id || "");
  const order = sampleOrders[orderId];

  const [status, setStatus] = useState(order?.status || "Pending");
  const [message, setMessage] = useState("");

  if (!order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Package size={45} className="text-gray-300" />
        <h2 className="mt-4 text-xl font-bold text-gray-800">
          Order not found
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          This order is not available in the current demo data.
        </p>
        <Link
          href="/seller/orders"
          className="mt-5 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  const subtotal = order.products.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0
  );

  const currentStep = timelineSteps.findIndex(
    (step) => step.label === status
  );

  const handleStatusUpdate = () => {
    if (status === "Cancelled") {
      setMessage("Order marked as cancelled in this demo.");
    } else {
      setMessage(`Order status updated to ${status} in this demo.`);
    }

    setTimeout(() => setMessage(""), 3000);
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
            Order #{order.id}
          </h1>

          <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <CalendarDays size={15} />
            Placed on {order.date}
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

      {/* Demo Notice */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Demo order details. Status changes are temporary and will not be saved
        after refreshing the page.
      </div>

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
              {status}
            </span>
            <span className="text-sm text-gray-400">
              Payment: {order.payment}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Update Order Status
          </label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <button
            onClick={handleStatusUpdate}
            className="mt-3 w-full rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            Update Status
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 xl:col-span-2">
          {/* Products */}
          <SectionCard title="Ordered Products" icon={Package}>
            <div className="space-y-5">
              {order.products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-5 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {product.variant}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      SKU: {product.sku}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-8 sm:justify-end">
                    <p className="text-sm text-gray-500">
                      Qty: {product.quantity}
                    </p>
                    <p className="font-semibold text-gray-900">
                      ₹
                      {(product.price * product.quantity).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="mt-6 space-y-3 border-t border-gray-100 pt-5">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping</span>
                <span>
                  {order.shipping === 0
                    ? "Free"
                    : `₹${order.shipping.toLocaleString("en-IN")}`}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Discount</span>
                <span>
                  -₹{order.discount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between border-t border-gray-100 pt-4 text-base font-bold text-gray-900">
                <span>Total Amount</span>
                <span>₹{order.total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </SectionCard>

          {/* Timeline */}
          <SectionCard title="Order Timeline" icon={Truck}>
            <div className="space-y-6">
              {timelineSteps.map((step, index) => {
                const completed =
                  status !== "Cancelled" &&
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

              {status === "Cancelled" && (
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
              {order.customer.name}
            </h3>

            <div className="mt-4 space-y-3">
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Mail size={15} />
                {order.customer.email}
              </p>

              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Phone size={15} />
                {order.customer.phone}
              </p>
            </div>
          </SectionCard>

          {/* Shipping Address */}
          <SectionCard title="Shipping Address" icon={MapPin}>
            <h3 className="font-semibold text-gray-900">
              {order.address.name}
            </h3>

            <div className="mt-3 space-y-1 text-sm leading-6 text-gray-500">
              <p>{order.address.line1}</p>
              <p>{order.address.line2}</p>
              <p>{order.address.city}, {order.address.state}</p>
              <p>PIN: {order.address.pincode}</p>
            </div>
          </SectionCard>

          {/* Payment */}
          <SectionCard title="Payment Information" icon={CreditCard}>
            <div className="space-y-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-500">Payment Status</span>
                <span
                  className={`font-semibold ${
                    order.payment === "Paid"
                      ? "text-green-600"
                      : "text-amber-600"
                  }`}
                >
                  {order.payment}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-500">Payment Method</span>
                <span className="font-medium text-gray-800">
                  {order.paymentMethod}
                </span>
              </div>

              <div className="flex justify-between gap-3 border-t border-gray-100 pt-4 text-sm">
                <span className="text-gray-500">Total Paid</span>
                <span className="font-bold text-gray-900">
                  ₹{order.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
