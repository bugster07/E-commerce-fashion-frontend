"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  Search,
  Users,
  UserCheck,
  IndianRupee,
  ShoppingBag,
  Eye,
  Mail,
  Phone,
} from "lucide-react";

const PAGE_SIZE = 20;

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

// Net spend per currency = gross minus refunded.
const formatSpent = (totals) =>
  totals
    .map((t) =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: t.currency,
      }).format(Number(t.gross_amount) - Number(t.refunded_amount))
    )
    .join(" + ") || "—";

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({ total: "—", repeat: "—" });

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });
    if (query) params.set("search", query);
    if (status !== "All") params.set("repeat_customer", status);

    setLoading(true);
    setError("");

    apiRequest(`vendor/customers/?${params}`)
      .then((data) => {
        if (!active) return;
        setCustomers(data.results);
        setCount(data.count);
      })
      .catch((err) => {
        if (!active) return;
        setCustomers([]);
        setCount(0);
        setError(err.message);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [page, query, status]);

  useEffect(() => {
    const getCount = (filter) =>
      apiRequest(`vendor/customers/?page_size=1${filter}`).then((d) => d.count);

    Promise.all([getCount(""), getCount("&repeat_customer=true")])
      .then(([total, repeat]) => setStats({ total, repeat }))
      .catch(() => setStats({ total: "—", repeat: "—" }));
  }, []);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage customers who purchase from your store.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Customers" value={stats.total} icon={Users} color="bg-red-50 text-red-600" />
        <StatCard title="Repeat Customers" value={stats.repeat} icon={UserCheck} color="bg-green-50 text-green-600" />
        <StatCard title="Total Orders" value="—" icon={ShoppingBag} color="bg-blue-50 text-blue-600" />
        <StatCard title="Customer Spending" value="—" icon={IndianRupee} color="bg-amber-50 text-amber-600" />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900">All Customers</h2>
          <p className="mt-1 text-sm text-gray-500">Customer directory and purchase history.</p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                maxLength={150}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by customer ID or order number..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
              />
            </div>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-400 sm:w-44"
            >
              <option value="All">All Customers</option>
              <option value="true">Repeat</option>
              <option value="false">One-time</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Orders</th>
                <th className="px-5 py-4">Total Spent</th>
                <th className="px-5 py-4">First Purchase</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {!loading && customers.map((customer) => (
                <tr key={customer.customer_id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 font-semibold text-red-600">
                        {customer.display_name.charAt(0)}
                      </div>
                      <span className="text-sm font-semibold text-gray-800">{customer.display_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="flex items-center gap-2 text-sm text-gray-400"><Mail size={14} />Not shared</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{customer.total_orders}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-800">{formatSpent(customer.purchase_totals)}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{formatDate(customer.first_purchase)}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${customer.repeat_customer ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {customer.repeat_customer ? "Repeat" : "One-time"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelectedCustomer(customer)} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
              {(loading || (!error && customers.length === 0)) && (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-500">{loading ? "Loading customers..." : "No customers found."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
          <div className="flex items-center justify-between gap-3">
            <span>Showing {customers.length} of {count} customers</span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={loading || page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Previous</button>
              <span>{page} / {totalPages}</span>
              <button type="button" disabled={loading || page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Customer Details</h2>
              <button onClick={() => setSelectedCustomer(null)} className="text-xl text-gray-400 hover:text-gray-700">×</button>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-lg font-bold text-red-600">
                {selectedCustomer.display_name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{selectedCustomer.display_name}</p>
                <p className="text-sm text-gray-500">{selectedCustomer.repeat_customer ? "Repeat" : "One-time"}</p>
              </div>
            </div>
            <div className="mt-5 space-y-3 text-sm text-gray-600">
              <p>Total Orders: {selectedCustomer.total_orders}</p>
              <p>Total Spent: {formatSpent(selectedCustomer.purchase_totals)}</p>
              <p>First purchase: {formatDate(selectedCustomer.first_purchase)}</p>
              <p>Last purchase: {formatDate(selectedCustomer.last_purchase)}</p>
            </div>
            <button onClick={() => setSelectedCustomer(null)} className="mt-6 w-full rounded-lg bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}