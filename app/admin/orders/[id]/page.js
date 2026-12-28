
"use client";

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
  Download,
  Phone,
  Mail,
  CalendarDays,
  IndianRupee,
} from "lucide-react";

const demoOrders = {
  "STY-1048": {
    id: "STY-1048",
    date: "27 December 2026",
    status: "Delivered",
    payment: "Paid",
    method: "UPI",
    customer: {
      name: "Aarav Sharma",
      email: "aarav@gmail.com",
      phone: "+91 98765 43210",
    },
    address: {
      name: "Aarav Sharma",
      street: "House No. 24, Civil Lines",
      city: "Jhansi",
      state: "Uttar Pradesh",
      pincode: "284001",
    },
    items: [
      {
        id: 1,
        name: "Oversized Cotton Tee",
        variant: "Ivory / XL",
        sku: "STY-TEE-001",
        price: 999,
        quantity: 1,
      },
      {
        id: 2,
        name: "Classic Everyday Cap",
        variant: "Black / Free Size",
        sku: "STY-CAP-012",
        price: 500,
        quantity: 1,
      },
    ],
    subtotal: 1499,
    shipping: 0,
    discount: 0,
    total: 1499,
    timeline: [
      {
        title: "Order Placed",
        description: "Customer successfully placed the order.",
        date: "27 Dec 2026 · 10:30 AM",
        completed: true,
      },
      {
        title: "Order Confirmed",
        description: "Order has been confirmed.",
        date: "27 Dec 2026 · 11:15 AM",
        completed: true,
      },
      {
        title: "Order Shipped",
        description: "Package handed over to delivery partner.",
        date: "28 Dec 2026 · 09:00 AM",
        completed: true,
      },
      {
        title: "Delivered",
        description: "Package successfully delivered to customer.",
        date: "29 Dec 2026 · 02:45 PM",
        completed: true,
      },
    ],
  },
};

const fallbackOrder = {
  id: "STY-1047",
  date: "26 December 2026",
  status: "Processing",
  payment: "Paid",
  method: "UPI",
  customer: {
    name: "Priya Verma",
    email: "priya@gmail.com",
    phone: "+91 98765 43211",
  },
  address: {
    name: "Priya Verma",
    street: "Sector 15, Near Main Market",
    city: "Noida",
    state: "Uttar Pradesh",
    pincode: "201301",
  },
  items: [
    {
      id: 1,
      name: "Classic Denim Jacket",
      variant: "Blue / M",
      sku: "STY-JKT-018",
      price: 2899,
      quantity: 1,
    },
  ],
  subtotal: 2899,
  shipping: 0,
  discount: 0,
  total: 2899,
  timeline: [
    {
      title: "Order Placed",
      description: "Customer successfully placed the order.",
      date: "26 Dec 2026 · 10:30 AM",
      completed: true,
    },
    {
      title: "Order Confirmed",
      description: "Order has been confirmed.",
      date: "26 Dec 2026 · 11:15 AM",
      completed: true,
    },
    {
      title: "Order Processing",
      description: "Your order is being prepared.",
      date: "In progress",
      completed: true,
    },
    {
      title: "Shipped",
      description: "Waiting for shipment.",
      date: "Pending",
      completed: false,
    },
    {
      title: "Delivered",
      description: "Waiting for delivery.",
      date: "Pending",
      completed: false,
    },
  ],
};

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

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id;

  const order = demoOrders[orderId] || {
    ...fallbackOrder,
    id: orderId || fallbackOrder.id,
  };

  const statusColors = {
    Delivered: "bg-green-50 text-green-700",
    Processing: "bg-blue-50 text-blue-700",
    Shipped: "bg-purple-50 text-purple-700",
    Pending: "bg-amber-50 text-amber-700",
    Cancelled: "bg-red-50 text-red-700",
  };

  const formatPrice = (price) => `₹${price.toLocaleString("en-IN")}`;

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
            Order #{order.id}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Placed on {order.date}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Printer size={17} />
            Print
          </button>

          <button
            type="button"
            onClick={() => alert("Connect invoice download with the API.")}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Download size={17} />
            Invoice
          </button>
        </div>
      </div>

      {/* Demo Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Preview data:</strong> This order is using sample information.
        Connect the order details API to display real records.
      </div>

      {/* Status Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm text-gray-500">Current Order Status</p>
          <span
            className={`mt-2 inline-flex rounded-full px-4 py-2 text-sm font-bold ${statusColors[order.status] || statusColors.Pending}`}
          >
            {order.status}
          </span>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-sm text-gray-500">Order Total</p>
          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {formatPrice(order.total)}
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Payment: {order.payment}
          </p>
        </div>
      </section>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {/* Products */}
          <InfoCard title="Ordered Products" icon={Package}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead className="border-b border-gray-100 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="pb-3 font-semibold">Product</th>
                    <th className="pb-3 font-semibold">Price</th>
                    <th className="pb-3 font-semibold">Qty</th>
                    <th className="pb-3 text-right font-semibold">Total</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4">
                        <p className="text-sm font-semibold text-gray-900">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.variant}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          SKU: {item.sku}
                        </p>
                      </td>
                      <td className="py-4 text-sm text-gray-600">
                        {formatPrice(item.price)}
                      </td>
                      <td className="py-4 text-sm text-gray-600">
                        {item.quantity}
                      </td>
                      <td className="py-4 text-right text-sm font-semibold text-gray-900">
                        {formatPrice(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto mt-5 max-w-xs space-y-3 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-sm text-gray-500">
                Subtotal
                <span className="font-medium text-gray-800">
                  {formatPrice(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                Shipping
                <span className="font-medium text-gray-800">
                  {order.shipping === 0
                    ? "Free"
                    : formatPrice(order.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                Discount
                <span className="font-medium text-green-600">
                  -{formatPrice(order.discount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-bold text-gray-900">
                Total
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </InfoCard>

          {/* Timeline */}
          <InfoCard title="Order Timeline" icon={Clock3}>
            <div className="space-y-6">
              {order.timeline.map((event, index) => (
                <div key={event.title} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        event.completed
                          ? "bg-green-50 text-green-600"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      <CheckCircle2 size={19} />
                    </div>

                    {index !== order.timeline.length - 1 && (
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
                      {event.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </InfoCard>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Customer */}
          <InfoCard title="Customer Information" icon={UserRound}>
            <h3 className="font-bold text-gray-900">
              {order.customer.name}
            </h3>

            <div className="mt-4 space-y-3">
              <p className="flex items-center gap-3 text-sm text-gray-600">
                <Mail size={17} className="text-gray-400" />
                {order.customer.email}
              </p>
              <p className="flex items-center gap-3 text-sm text-gray-600">
                <Phone size={17} className="text-gray-400" />
                {order.customer.phone}
              </p>
            </div>
          </InfoCard>

          {/* Address */}
          <InfoCard title="Shipping Address" icon={MapPin}>
            <p className="font-semibold text-gray-900">
              {order.address.name}
            </p>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              {order.address.street}
              <br />
              {order.address.city}, {order.address.state}
              <br />
              PIN: {order.address.pincode}
            </p>
          </InfoCard>

          {/* Payment */}
          <InfoCard title="Payment Information" icon={CreditCard}>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400">Payment Method</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {order.method}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Payment Status</p>
                <span className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                  {order.payment}
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-400">Transaction Amount</p>
                <p className="mt-1 flex items-center gap-1 text-lg font-bold text-gray-900">
                  <IndianRupee size={17} />
                  {order.total.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </InfoCard>

          {/* Delivery */}
          <InfoCard title="Delivery Information" icon={Truck}>
            <p className="text-sm text-gray-500">
              Delivery status
            </p>
            <p className="mt-2 font-semibold text-gray-900">
              {order.status}
            </p>
            <p className="mt-3 text-xs text-gray-400">
              Tracking information will be displayed when connected to the
              shipping API.
            </p>
          </InfoCard>
        </div>
      </div>
    </div>
  );
}
