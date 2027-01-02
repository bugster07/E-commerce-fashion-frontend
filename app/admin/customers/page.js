"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";

import {
  Users,
  Search,
  UserCheck,
  UserPlus,
  UserX,
} from "lucide-react";

function MetricCard({ title, value, icon: Icon, color }) {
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

    </div>
  );
}

const cards = [
  ["Total Customers", "total_customers", Users, "bg-red-50 text-red-600"],
  ["Active Customers", "active_customers", UserCheck, "bg-green-50 text-green-600"],
  ["New (30 days)", "new", UserPlus, "bg-orange-50 text-orange-600"],
  ["Blocked Customers", "blocked_customers", UserX, "bg-red-50 text-red-600"],
];
const tabs = [["All Customers", ""], ["Active", "active"], ["Blocked", "blocked"]];

export default function CustomersPage() {
  const [data, setData] = useState({ count: 0, results: [] });
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const query = new URLSearchParams({ page, page_size: 20 });
      if (search.trim()) query.set("search", search.trim());
      if (status) query.set("status", status);
      try {
        const [list, counts] = await Promise.all([
          apiRequest(`admin/customers/?${query}`),
          apiRequest("admin/customers/stats/"),
        ]);
        if (!active) return;
        setData(list);
        setStats({ ...counts, new: counts.new_registrations?.count });
        setError("");
      } catch (err) {
        if (active) setError(err.message);
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, status, page, reload]);

  const changeStatus = async (customer) => {
    const action = customer.status === "blocked" ? "unblock" : "block";
    const reason = window.prompt(`Reason to ${action} ${customer.email}`);
    if (reason === null) return;
    if (action === "block" && reason.trim().length < 5) {
      setError("Reason must be at least 5 characters.");
      return;
    }
    try {
      await apiRequest(`admin/customers/${customer.id}/${action}/`, {
        method: "POST",
        body: reason.trim() ? { reason: reason.trim() } : {},
      });
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const pages = Math.max(1, Math.ceil(data.count / 20));

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers Management</h1>
        <p className="mt-1 text-sm text-gray-500">Manage registered customers and monitor their activity.</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([title, key, icon, color]) => (
          <MetricCard key={key} title={title} value={stats?.[key] ?? "—"} icon={icon} color={color} />
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="space-y-4 border-b border-gray-100 p-6">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 sm:max-w-sm">
            <Search size={18} className="text-gray-400" />
            <input value={search} maxLength={100} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search customer..." aria-label="Search customer" className="w-full text-sm outline-none" />
          </div>
          <div className="flex gap-6">
            {tabs.map(([label, value]) => (
              <button key={label} type="button" onClick={() => { setStatus(value); setPage(1); }} className={`border-b-2 pb-2 text-sm font-medium ${status === value ? "border-red-600 text-red-600" : "border-transparent text-gray-400"}`}>{label}</button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>{["Customer", "Contact", "Join Date", "Total Orders", "Status", "Actions"].map((h) => <th key={h} className="px-6 py-4 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {data.results.map((c) => (
                <tr key={c.id} className="border-t border-gray-100">
                  <td className="px-6 py-4 font-medium text-gray-900">{c.full_name || "—"}</td>
                  <td className="px-6 py-4 text-gray-500">{c.email}<br />{c.phone}</td>
                  <td className="px-6 py-4">{new Date(c.registered_at).toLocaleDateString("en-IN")}</td>
                  <td className="px-6 py-4">{c.order_count}</td>
                  <td className="px-6 py-4 capitalize">{c.status}</td>
                  <td className="px-6 py-4">
                    {["active", "inactive", "blocked"].includes(c.status) && (
                      <button type="button" onClick={() => changeStatus(c)} className="font-medium text-red-600">{c.status === "blocked" ? "Unblock" : "Block"}</button>
                    )}
                  </td>
                </tr>
              ))}
              {!data.results.length && <tr><td colSpan={6} className="py-14 text-center text-gray-400">No customers to show</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4 text-xs text-gray-500">
          <span>{data.count} customers · page {page} of {pages}</span>
          <span className="flex gap-4">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">Previous</button>
            <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Next</button>
          </span>
        </div>
      </div>
    </div>
  );
}
