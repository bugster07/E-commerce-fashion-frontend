"use client";

import {
  Users,
  AlertTriangle,
  Info,
  Search,
  Download,
  UserCheck,
  UserPlus,
  UserX,
} from "lucide-react";

const stats = [
  {
    title: "Total Customers",
    value: "—",
    icon: Users,
    color: "bg-red-50 text-red-600",
    subtitle: "Awaiting global customer API",
  },
  {
    title: "Active Customers",
    value: "—",
    icon: UserCheck,
    color: "bg-green-50 text-green-600",
    subtitle: "Awaiting backend data",
  },
  {
    title: "New Customers",
    value: "—",
    icon: UserPlus,
    color: "bg-orange-50 text-orange-600",
    subtitle: "Awaiting backend data",
  },
  {
    title: "Blocked Customers",
    value: "—",
    icon: UserX,
    color: "bg-red-50 text-red-600",
    subtitle: "Awaiting backend data",
  },
];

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

      <h2 className="mt-4 text-3xl font-bold text-gray-900">
        {value}
      </h2>

      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

const tabs = ["All Customers", "Active", "New Customers", "Blocked"];

export default function CustomersPage() {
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

        <button
          type="button"
          disabled
          title="Global customer API unavailable"
          aria-disabled="true"
          className="flex cursor-not-allowed items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-400"
        >
          <Download size={17} />
          Export Customers
        </button>
      </div>

      {/* Backend API Status */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertTriangle
          size={20}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <div>
          <p className="text-sm font-semibold text-amber-900">
            Global Customer API Integration Pending
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-800">
            The current backend API documentation does not provide
            platform-wide customer listing, customer details,
            purchase history or customer account management.
            These features require dedicated Super Admin APIs.
          </p>
        </div>
      </div>

      {/* Statistics */}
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

          {/* Search UI */}
          <div
            title="Search will be enabled after global customer API integration"
            className="mt-6 flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 opacity-60 sm:max-w-sm"
          >
            <Search size={18} className="text-gray-400" />

            <input
              disabled
              type="text"
              placeholder="Search customer..."
              aria-label="Search customer"
              className="w-full cursor-not-allowed text-sm outline-none"
            />
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {tabs.map((tab, index) => (
              <button
                key={tab}
                type="button"
                disabled
                title="Customer filters unavailable until API integration"
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium ${
                  index === 0
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-400"
                } cursor-not-allowed`}
              >
                {tab}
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

            <tbody>
              <tr>
                <td colSpan={7} className="py-14 text-center">
                  <Users
                    size={36}
                    className="mx-auto mb-3 text-gray-300"
                  />

                  <p className="font-semibold text-gray-700">
                    Customer API Not Available
                  </p>

                  <p className="mt-2 text-sm text-gray-400">
                    Customer records will appear here once the
                    global customer management API is implemented.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing 0 customers
          </p>

          <p className="text-xs text-amber-600">
            Waiting for backend API
          </p>
        </div>
      </div>

      {/* Backend Requirement */}
      <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-5">
        <Info
          size={19}
          className="mt-0.5 shrink-0 text-gray-500"
        />

        <div>
          <p className="text-sm font-semibold text-gray-800">
            Backend Integration Requirement
          </p>

          <p className="mt-1 text-sm leading-6 text-gray-500">
            Request permission-protected global customer listing,
            search, pagination, customer detail, purchase history,
            status management and account lifecycle management
            endpoints from the backend team.
          </p>
        </div>
      </div>
    </div>
  );
}