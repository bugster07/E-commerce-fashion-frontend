
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Store,
  CheckCircle2,
  Clock,
  XCircle,
  MoreHorizontal,
  Eye,
  Check,
  X,
  Filter,
  Download,
} from "lucide-react";

const initialVendors = [
  {
    id: "VEN-001",
    name: "Urban Threads",
    owner: "Rahul Sharma",
    email: "urban@example.com",
    category: "Fashion & Apparel",
    date: "Dec 20, 2026",
    revenue: "₹1,25,000",
    status: "Approved",
    initials: "UT",
  },
  {
    id: "VEN-002",
    name: "Style Avenue",
    owner: "Priya Verma",
    email: "style@example.com",
    category: "Women's Fashion",
    date: "Dec 22, 2026",
    revenue: "₹85,000",
    status: "Pending",
    initials: "SA",
  },
  {
    id: "VEN-003",
    name: "Tech Zone",
    owner: "Amit Gupta",
    email: "tech@example.com",
    category: "Electronics",
    date: "Dec 23, 2026",
    revenue: "₹2,10,000",
    status: "Approved",
    initials: "TZ",
  },
  {
    id: "VEN-004",
    name: "Fashion Hub",
    owner: "Sneha Singh",
    email: "fashion@example.com",
    category: "Clothing",
    date: "Dec 24, 2026",
    revenue: "₹0",
    status: "Pending",
    initials: "FH",
  },
  {
    id: "VEN-005",
    name: "Home Essentials",
    owner: "Karan Mehta",
    email: "home@example.com",
    category: "Home & Living",
    date: "Dec 25, 2026",
    revenue: "₹45,000",
    status: "Rejected",
    initials: "HE",
  },
];

const statusStyles = {
  Approved: "bg-green-50 text-green-700",
  Pending: "bg-orange-50 text-orange-700",
  Rejected: "bg-red-50 text-red-600",
};

export default function VendorsPage() {
  const [vendors, setVendors] = useState(initialVendors);
  const [activeTab, setActiveTab] = useState("All Vendors");
  const [search, setSearch] = useState("");

  const counts = {
    all: vendors.length,
    approved: vendors.filter((v) => v.status === "Approved").length,
    pending: vendors.filter((v) => v.status === "Pending").length,
    rejected: vendors.filter((v) => v.status === "Rejected").length,
  };

  const filteredVendors = vendors.filter((vendor) => {
    const matchesTab =
      activeTab === "All Vendors" || vendor.status === activeTab;

    const searchTerm = search.toLowerCase();

    const matchesSearch =
      vendor.name.toLowerCase().includes(searchTerm) ||
      vendor.owner.toLowerCase().includes(searchTerm) ||
      vendor.email.toLowerCase().includes(searchTerm);

    return matchesTab && matchesSearch;
  });

  const updateStatus = (id, status) => {
    setVendors((prev) =>
      prev.map((vendor) =>
        vendor.id === id ? { ...vendor, status } : vendor
      )
    );
  };

  const stats = [
    {
      title: "Total Vendors",
      value: counts.all,
      icon: Store,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Approved Vendors",
      value: counts.approved,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending Applications",
      value: counts.pending,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Rejected Vendors",
      value: counts.rejected,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Vendor Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage marketplace sellers and their applications.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700">
          <Download size={17} />
          Export Vendors
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.title}</p>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-gray-900">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Vendor Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            All Vendors
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            View and manage all registered marketplace vendors.
          </p>

          {/* Search and Filters */}
          <div className="mt-6 flex flex-wrap justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendors..."
                className="w-full text-sm text-gray-700 outline-none"
              />
            </div>

            <button className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600">
              <Filter size={17} />
              Filters
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {["All Vendors", "Approved", "Pending", "Rejected"].map(
              (tab) => (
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
                    {tab === "All Vendors"
                      ? counts.all
                      : tab === "Approved"
                        ? counts.approved
                        : tab === "Pending"
                          ? counts.pending
                          : counts.rejected}
                  </span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Vendor</th>
                <th className="px-6 py-4 font-medium">Owner</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Join Date</th>
                <th className="px-6 py-4 font-medium">Revenue</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredVendors.map((vendor) => (
                <tr
                  key={vendor.id}
                  className="transition hover:bg-gray-50"
                >
                  {/* Vendor */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-sm font-semibold text-red-600">
                        {vendor.initials}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {vendor.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {vendor.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Owner */}
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-700">
                      {vendor.owner}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {vendor.email}
                    </p>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {vendor.category}
                  </td>

                  {/* Join Date */}
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {vendor.date}
                  </td>

                  {/* Revenue */}
                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                    {vendor.revenue}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[vendor.status]}`}
                    >
                      {vendor.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {/* View Vendor Details */}
                      <Link
                        href={`/admin/vendors/${Number(
                          vendor.id.split("-")[1]
                        )}`}
                        title="View vendor details"
                        aria-label={`View ${vendor.name} details`}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Eye size={17} />
                      </Link>

                      {/* Approve / Reject */}
                      {vendor.status === "Pending" && (
                        <>
                          <button
                            title="Approve vendor"
                            onClick={() =>
                              updateStatus(vendor.id, "Approved")
                            }
                            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                          >
                            <Check size={17} />
                          </button>

                          <button
                            title="Reject vendor"
                            onClick={() =>
                              updateStatus(vendor.id, "Rejected")
                            }
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                          >
                            <X size={17} />
                          </button>
                        </>
                      )}

                      <button
                        title="More options"
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {filteredVendors.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No vendors found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredVendors.length} of {vendors.length} vendors
          </p>

          <p className="text-xs text-gray-400">Demo data</p>
        </div>
      </div>
    </div>
  );
}
