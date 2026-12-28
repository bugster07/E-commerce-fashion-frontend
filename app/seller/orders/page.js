
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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

const initialOrders = [
  {
    id: "STY-1024",
    customer: "Aarav Sharma",
    email: "aarav@example.com",
    date: "26 Dec 2026",
    items: 2,
    amount: 2499,
    payment: "Paid",
    status: "Processing",
  },
  {
    id: "STY-1023",
    customer: "Priya Verma",
    email: "priya@example.com",
    date: "25 Dec 2026",
    items: 3,
    amount: 4599,
    payment: "Paid",
    status: "Shipped",
  },
  {
    id: "STY-1022",
    customer: "Rahul Gupta",
    email: "rahul@example.com",
    date: "25 Dec 2026",
    items: 1,
    amount: 1299,
    payment: "Pending",
    status: "Pending",
  },
  {
    id: "STY-1021",
    customer: "Ananya Singh",
    email: "ananya@example.com",
    date: "24 Dec 2026",
    items: 2,
    amount: 3299,
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "STY-1020",
    customer: "Rohan Mehta",
    email: "rohan@example.com",
    date: "24 Dec 2026",
    items: 1,
    amount: 1899,
    payment: "Failed",
    status: "Cancelled",
  },
  {
    id: "STY-1019",
    customer: "Sneha Patel",
    email: "sneha@example.com",
    date: "23 Dec 2026",
    items: 4,
    amount: 5999,
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "STY-1018",
    customer: "Kabir Khan",
    email: "kabir@example.com",
    date: "22 Dec 2026",
    items: 2,
    amount: 2799,
    payment: "Paid",
    status: "Shipped",
  },
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700",
  Processing: "bg-blue-50 text-blue-700",
  Shipped: "bg-violet-50 text-violet-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-600",
};

const paymentStyles = {
  Paid: "bg-green-50 text-green-700",
  Pending: "bg-amber-50 text-amber-700",
  Failed: "bg-red-50 text-red-600",
  Refunded: "bg-gray-100 text-gray-600",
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
  const [orders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchMatch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.email.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "All" || order.status === statusFilter;

      const paymentMatch =
        paymentFilter === "All" || order.payment === paymentFilter;

      return searchMatch && statusMatch && paymentMatch;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const totalRevenue = orders
    .filter((order) => order.payment === "Paid")
    .reduce((total, order) => total + order.amount, 0);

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

      {/* Demo Notice */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Demo data: Orders shown here are sample records. Live order data will
        be connected through the backend API.
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Orders"
          value={orders.length}
          icon={ShoppingBag}
          color="bg-red-50 text-red-600"
        />
        <SummaryCard
          title="Pending Orders"
          value={orders.filter((o) => o.status === "Pending").length}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
        />
        <SummaryCard
          title="Shipped Orders"
          value={orders.filter((o) => o.status === "Shipped").length}
          icon={Truck}
          color="bg-violet-50 text-violet-600"
        />
        <SummaryCard
          title="Paid Revenue"
          value={`₹${totalRevenue.toLocaleString("en-IN")}`}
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
                placeholder="Search order ID, customer or email..."
                value={search}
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
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-red-400 sm:w-44"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Payment Filter */}
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400 sm:w-40"
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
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
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition hover:bg-gray-50/70"
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-gray-900">
                      #{order.id}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-gray-800">
                      {order.customer}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {order.email}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {order.date}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.items} items
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    ₹{order.amount.toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${paymentStyles[order.payment]}`}
                    >
                      {order.payment}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[order.status]}`}
                    >
                      {order.status}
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

              {filteredOrders.length === 0 && (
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
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>
    </div>
  );
}
