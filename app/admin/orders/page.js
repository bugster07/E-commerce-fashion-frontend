
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ShoppingBag,
  CheckCircle2,
  Clock,
  XCircle,
  Truck,
  Eye,
  Filter,
  Download,
  MoreHorizontal,
  IndianRupee,
} from "lucide-react";

const initialOrders = [
  {
    id: "STY-1024",
    customer: "Aarav Sharma",
    email: "aarav@gmail.com",
    vendor: "Urban Threads",
    date: "Dec 24, 2026",
    amount: 1899,
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "STY-1023",
    customer: "Ananya Singh",
    email: "ananya@gmail.com",
    vendor: "Style Avenue",
    date: "Dec 23, 2026",
    amount: 899,
    payment: "Paid",
    status: "Processing",
  },
  {
    id: "STY-1022",
    customer: "Rohan Verma",
    email: "rohan@gmail.com",
    vendor: "Tech Zone",
    date: "Dec 22, 2026",
    amount: 2499,
    payment: "Paid",
    status: "Shipped",
  },
  {
    id: "STY-1021",
    customer: "Isha Gupta",
    email: "isha@gmail.com",
    vendor: "Fashion Hub",
    date: "Dec 21, 2026",
    amount: 1299,
    payment: "Refunded",
    status: "Cancelled",
  },
  {
    id: "STY-1020",
    customer: "Kabir Mehta",
    email: "kabir@gmail.com",
    vendor: "Home Essentials",
    date: "Dec 20, 2026",
    amount: 1599,
    payment: "Pending",
    status: "Processing",
  },
  {
    id: "STY-1019",
    customer: "Meera Kapoor",
    email: "meera@gmail.com",
    vendor: "Urban Threads",
    date: "Dec 19, 2026",
    amount: 2999,
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "STY-1018",
    customer: "Aditya Jain",
    email: "aditya@gmail.com",
    vendor: "Tech Zone",
    date: "Dec 18, 2026",
    amount: 3499,
    payment: "Paid",
    status: "Shipped",
  },
];

const orderStatusStyles = {
  Delivered: "bg-green-50 text-green-700",
  Processing: "bg-orange-50 text-orange-700",
  Shipped: "bg-blue-50 text-blue-700",
  Cancelled: "bg-red-50 text-red-600",
};

const paymentStyles = {
  Paid: "bg-green-50 text-green-700",
  Pending: "bg-orange-50 text-orange-700",
  Refunded: "bg-gray-100 text-gray-600",
};

function StatusBadge({ status, styles }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function MetricCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <h2 className="mt-4 text-3xl font-bold text-gray-900">{value}</h2>
      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const [activeTab, setActiveTab] = useState("All Orders");
  const [search, setSearch] = useState("");

  const counts = {
    all: orders.length,
    delivered: orders.filter((o) => o.status === "Delivered").length,
    processing: orders.filter((o) => o.status === "Processing").length,
    shipped: orders.filter((o) => o.status === "Shipped").length,
    cancelled: orders.filter((o) => o.status === "Cancelled").length,
  };

  const totalRevenue = orders
    .filter((o) => o.payment === "Paid" && o.status !== "Cancelled")
    .reduce((sum, order) => sum + order.amount, 0);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesTab =
        activeTab === "All Orders" || order.status === activeTab;

      const term = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(term) ||
        order.customer.toLowerCase().includes(term) ||
        order.vendor.toLowerCase().includes(term) ||
        order.email.toLowerCase().includes(term);

      return matchesTab && matchesSearch;
    });
  }, [orders, activeTab, search]);

  const stats = [
    {
      title: "Total Orders",
      value: counts.all,
      icon: ShoppingBag,
      color: "bg-red-50 text-red-600",
      subtitle: "All marketplace orders",
    },
    {
      title: "Delivered",
      value: counts.delivered,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      subtitle: "Successfully delivered",
    },
    {
      title: "Processing",
      value: counts.processing,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
      subtitle: "Currently being processed",
    },
    {
      title: "Cancelled",
      value: counts.cancelled,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
      subtitle: "Cancelled orders",
    },
  ];

  const updateOrderStatus = (id, status) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Orders Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage all marketplace orders.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
          <Download size={17} />
          Export Orders
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Revenue Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-100 bg-red-50/50 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-3 text-red-600 shadow-sm">
            <IndianRupee size={22} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Collected Order Revenue</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </h2>
          </div>
        </div>
        <p className="text-xs text-gray-500">
          Based on paid, non-cancelled demo orders
        </p>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            All Orders
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            View customer purchases, vendors and payment information.
          </p>

          {/* Search */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order, customer or vendor..."
                className="w-full text-sm text-gray-700 outline-none"
              />
            </div>

            <button className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
              <Filter size={17} />
              Filters
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {[
              "All Orders",
              "Processing",
              "Shipped",
              "Delivered",
              "Cancelled",
            ].map((tab) => (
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
                  {tab === "All Orders"
                    ? counts.all
                    : tab === "Processing"
                      ? counts.processing
                      : tab === "Shipped"
                        ? counts.shipped
                        : tab === "Delivered"
                          ? counts.delivered
                          : counts.cancelled}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Order ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Vendor</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Payment</th>
                <th className="px-6 py-4 font-medium">Order Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-gray-800">
                      #{order.id}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-gray-800">
                      {order.customer}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {order.email}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {order.vendor}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    {order.date}
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                    ₹{order.amount.toLocaleString("en-IN")}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge
                      status={order.payment}
                      styles={paymentStyles}
                    />
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge
                      status={order.status}
                      styles={orderStatusStyles}
                    />
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        title="View order"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Eye size={17} />
                      </button>

                      {order.status !== "Cancelled" &&
                        order.status !== "Delivered" && (
                          <select
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value)
                            }
                            title="Update order status"
                            className="max-w-[105px] rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs text-gray-600 outline-none focus:border-red-300"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}

                      <button
                        title="More options"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>
          <p className="text-xs text-gray-400">Demo data</p>
        </div>
      </div>
    </div>
  );
}
