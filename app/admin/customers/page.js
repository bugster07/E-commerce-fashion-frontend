
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserPlus,
  UserX,
  Eye,
  Ban,
  CheckCircle2,
  Filter,
  Download,
  MoreHorizontal,
  Mail,
  Phone,
  ShoppingBag,
  IndianRupee,
} from "lucide-react";

const initialCustomers = [
  {
    id: "CUS-001",
    name: "Aarav Sharma",
    email: "aarav@gmail.com",
    phone: "+91 98765 43210",
    joined: "Dec 20, 2026",
    orders: 12,
    spent: 18450,
    status: "Active",
    initials: "AS",
  },
  {
    id: "CUS-002",
    name: "Ananya Singh",
    email: "ananya@gmail.com",
    phone: "+91 98765 12345",
    joined: "Dec 21, 2026",
    orders: 8,
    spent: 12400,
    status: "Active",
    initials: "AS",
  },
  {
    id: "CUS-003",
    name: "Rohan Verma",
    email: "rohan@gmail.com",
    phone: "+91 98765 67890",
    joined: "Dec 22, 2026",
    orders: 15,
    spent: 25600,
    status: "Active",
    initials: "RV",
  },
  {
    id: "CUS-004",
    name: "Isha Gupta",
    email: "isha@gmail.com",
    phone: "+91 98765 11111",
    joined: "Dec 23, 2026",
    orders: 3,
    spent: 4200,
    status: "Blocked",
    initials: "IG",
  },
  {
    id: "CUS-005",
    name: "Kabir Mehta",
    email: "kabir@gmail.com",
    phone: "+91 98765 22222",
    joined: "Dec 24, 2026",
    orders: 6,
    spent: 9800,
    status: "Active",
    initials: "KM",
  },
  {
    id: "CUS-006",
    name: "Meera Kapoor",
    email: "meera@gmail.com",
    phone: "+91 98765 33333",
    joined: "Dec 25, 2026",
    orders: 0,
    spent: 0,
    status: "Active",
    initials: "MK",
  },
  {
    id: "CUS-007",
    name: "Aditya Jain",
    email: "aditya@gmail.com",
    phone: "+91 98765 44444",
    joined: "Dec 25, 2026",
    orders: 2,
    spent: 3200,
    status: "Blocked",
    initials: "AJ",
  },
];

const statusStyles = {
  Active: "bg-green-50 text-green-700",
  Blocked: "bg-red-50 text-red-600",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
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
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-gray-900">{value}</h2>
      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [activeTab, setActiveTab] = useState("All Customers");
  const [search, setSearch] = useState("");

  const counts = {
    all: customers.length,
    active: customers.filter((c) => c.status === "Active").length,
    blocked: customers.filter((c) => c.status === "Blocked").length,
    new: customers.filter((c) => c.orders === 0).length,
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesTab =
        activeTab === "All Customers" ||
        (activeTab === "New Customers"
          ? customer.orders === 0
          : customer.status === activeTab);

      const term = search.toLowerCase();

      const matchesSearch =
        customer.name.toLowerCase().includes(term) ||
        customer.email.toLowerCase().includes(term) ||
        customer.phone.toLowerCase().includes(term) ||
        customer.id.toLowerCase().includes(term);

      return matchesTab && matchesSearch;
    });
  }, [customers, activeTab, search]);

  const toggleStatus = (id) => {
    setCustomers((prev) =>
      prev.map((customer) =>
        customer.id === id
          ? {
              ...customer,
              status:
                customer.status === "Active" ? "Blocked" : "Active",
            }
          : customer
      )
    );
  };

  const stats = [
    {
      title: "Total Customers",
      value: counts.all,
      icon: Users,
      color: "bg-red-50 text-red-600",
      subtitle: "All registered customers",
    },
    {
      title: "Active Customers",
      value: counts.active,
      icon: UserCheck,
      color: "bg-green-50 text-green-600",
      subtitle: "Currently active accounts",
    },
    {
      title: "New Customers",
      value: counts.new,
      icon: UserPlus,
      color: "bg-orange-50 text-orange-600",
      subtitle: "No orders placed yet",
    },
    {
      title: "Blocked Customers",
      value: counts.blocked,
      icon: UserX,
      color: "bg-red-50 text-red-600",
      subtitle: "Restricted accounts",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Customers Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage registered customers and monitor their activity.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
          <Download size={17} />
          Export Customers
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            All Customers
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            View customer profiles, orders and account status.
          </p>

          {/* Search and Filters */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer..."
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
              "All Customers",
              "Active",
              "New Customers",
              "Blocked",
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
                  {tab === "All Customers"
                    ? counts.all
                    : tab === "Active"
                      ? counts.active
                      : tab === "New Customers"
                        ? counts.new
                        : counts.blocked}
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
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Contact</th>
                <th className="px-6 py-4 font-medium">Join Date</th>
                <th className="px-6 py-4 font-medium">Total Orders</th>
                <th className="px-6 py-4 font-medium">Total Spent</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="transition hover:bg-gray-50"
                >
                  {/* Customer */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-sm font-semibold text-red-600">
                        {customer.initials}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {customer.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {customer.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="px-6 py-4">
                    <p className="flex items-center gap-2 text-sm text-gray-700">
                      <Mail size={14} className="text-gray-400" />
                      {customer.email}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                      <Phone size={13} />
                      {customer.phone}
                    </p>
                  </td>

                  {/* Join Date */}
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {customer.joined}
                  </td>

                  {/* Orders */}
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-2 text-sm text-gray-700">
                      <ShoppingBag size={15} className="text-gray-400" />
                      {customer.orders}
                    </span>
                  </td>

                  {/* Spent */}
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1 text-sm font-semibold text-gray-800">
                      <IndianRupee size={14} />
                      {customer.spent.toLocaleString("en-IN")}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <StatusBadge status={customer.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        title="View customer"
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title={
                          customer.status === "Active"
                            ? "Block customer"
                            : "Unblock customer"
                        }
                        onClick={() => toggleStatus(customer.id)}
                        className={`rounded-lg p-2 transition ${
                          customer.status === "Active"
                            ? "text-red-500 hover:bg-red-50"
                            : "text-green-600 hover:bg-green-50"
                        }`}
                      >
                        {customer.status === "Active" ? (
                          <Ban size={17} />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                      </button>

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

              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredCustomers.length} of {customers.length} customers
          </p>
          <p className="text-xs text-gray-400">Demo data</p>
        </div>
      </div>
    </div>
  );
}
