"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  Plus,
  Search,
  Tag,
  TicketPercent,
  Copy,
  Trash2,
  CalendarDays,
  X,
  CheckCircle,
} from "lucide-react";

const PAGE_SIZE = 20;

const emptyForm = {
  code: "",
  type: "Percentage",
  value: "",
  minimum: "",
  limit: "",
  expiry: "",
};

export default function DiscountsPage() {
  const [coupons, setCoupons] = useState([]);
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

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

    setLoading(true);
    setPageError("");

    apiRequest(`vendor/coupons/?${params}`)
      .then((data) => {
        if (!active) return;
        setCoupons(data.results);
        setCount(data.count);
      })
      .catch((err) => {
        if (!active) return;
        setCoupons([]);
        setCount(0);
        setPageError(err.message);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [page, query, reloadKey]);

  useEffect(() => {
    apiRequest("vendor/coupons/summary/")
      .then(setSummary)
      .catch(() => setSummary(null));
  }, [reloadKey]);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");

    const code = form.code.trim().toUpperCase();
    const value = Number(form.value);
    const minimum = Number(form.minimum || 0);
    const limit = Number(form.limit);

    if (!code || !form.value || !form.limit || !form.expiry) {
      setError("Please fill all required fields.");
      return;
    }

    if (value <= 0 || minimum < 0 || limit <= 0) {
      setError("Enter valid positive values.");
      return;
    }

    if (form.type === "Percentage" && value > 100) {
      setError("Percentage discount cannot exceed 100%.");
      return;
    }

    if (new Date(form.expiry) < new Date(new Date().toDateString())) {
      setError("Expiry date cannot be in the past.");
      return;
    }

    setBusy(true);
    try {
      await apiRequest("vendor/coupons/", {
        method: "POST",
        body: {
          code,
          name: code,
          discount_type:
            form.type === "Percentage" ? "PERCENTAGE" : "FIXED_AMOUNT",
          discount_value: value.toFixed(2),
          currency: "INR",
          min_purchase_amount: minimum.toFixed(2),
          global_usage_limit: limit,
          starts_at: new Date().toISOString(),
          ends_at: `${form.expiry}T23:59:59+05:30`,
        },
      });
      setForm(emptyForm);
      setShowModal(false);
      setPage(1);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleCoupon = async (coupon) => {
    const action = coupon.is_active ? "deactivate" : "activate";
    setBusy(true);
    setPageError("");
    try {
      await apiRequest(`vendor/coupons/${coupon.id}/${action}/`, {
        method: "POST",
        body: {},
      });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setPageError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      alert(`Coupon ${code} copied!`);
    } catch {
      alert("Could not copy coupon code.");
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Discounts & Coupons</h1>
          <p className="mt-1 text-sm text-gray-500">Create and manage promotional offers for your store.</p>
        </div>
        <button onClick={() => { setError(""); setShowModal(true); }} className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600">
          <Plus size={17} /> Create Coupon
        </button>
      </div>

      {pageError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {pageError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "Total Coupons", value: summary?.total_coupons ?? "—", icon: Tag, color: "bg-red-50 text-red-600" },
          { title: "Active Coupons", value: summary?.active_coupons ?? "—", icon: CheckCircle, color: "bg-green-50 text-green-600" },
          { title: "Total Redemptions", value: summary?.redemption_analytics_available ? summary.redeemed_count : "—", icon: TicketPercent, color: "bg-blue-50 text-blue-600" },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{item.title}</p>
              <div className={`rounded-lg p-2.5 ${item.color}`}><item.icon size={19} /></div>
            </div>
            <h3 className="mt-4 text-2xl font-bold text-gray-900">{item.value}</h3>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900">All Coupons</h2>
          <div className="relative mt-4 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search coupon code..." className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2">
          {!loading && coupons.map((coupon) => (
            <div key={coupon.id} className="rounded-xl border border-gray-200 p-5 transition hover:border-red-200">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-red-50 p-3 text-red-500"><TicketPercent size={22} /></div>
                  <div>
                    <h3 className="font-bold tracking-wide text-gray-900">{coupon.code}</h3>
                    <p className="mt-1 text-xs text-gray-500">{coupon.discount_type === "PERCENTAGE" ? `${Number(coupon.discount_value)}% OFF` : coupon.discount_type === "FREE_SHIPPING" ? "Free shipping" : `${coupon.currency} ${Number(coupon.discount_value)} OFF`}</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${coupon.effective_status === "ACTIVE" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {coupon.effective_status}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-gray-400">Minimum Order</p><p className="mt-1 font-semibold text-gray-800">₹{Number(coupon.min_purchase_amount || 0).toLocaleString("en-IN")}</p></div>
                <div><p className="text-gray-400">Usage</p><p className="mt-1 font-semibold text-gray-800">—/{coupon.global_usage_limit ?? "∞"}</p></div>
                <div><p className="text-gray-400">Expiry Date</p><p className="mt-1 flex items-center gap-1 font-medium text-gray-700"><CalendarDays size={14} />{coupon.ends_at ? new Date(coupon.ends_at).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }) : "No expiry"}</p></div>
                <div><p className="text-gray-400">Remaining</p><p className="mt-1 font-semibold text-gray-800">—</p></div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <button onClick={() => copyCode(coupon.code)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600"><Copy size={14} /> Copy Code</button>
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleCoupon(coupon)} disabled={busy || !coupon.allowed_actions.includes(coupon.is_active ? "deactivate" : "activate")} className={`text-xs font-semibold disabled:opacity-50 ${coupon.is_active ? "text-amber-600" : "text-green-600"}`}>
                    {coupon.is_active ? "Deactivate" : "Activate"}
                  </button>
                  <button disabled title="Delete is not supported. Deactivate instead." className="cursor-not-allowed text-gray-300"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
          {(loading || (!pageError && coupons.length === 0)) && <p className="col-span-full py-10 text-center text-sm text-gray-500">{loading ? "Loading coupons..." : "No coupons found."}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
          <button type="button" disabled={loading || page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Previous</button>
          <span>{page} / {totalPages}</span>
          <button type="button" disabled={loading || page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Next</button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form onSubmit={handleCreate} className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Create New Coupon</h2>
              <button type="button" onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-700"><X size={21} /></button>
            </div>

            {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Coupon Code *</label>
                <input value={form.code} onChange={(e) => updateField("code", e.target.value.toUpperCase())} placeholder="e.g. SUMMER20" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm uppercase outline-none focus:border-red-400" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Discount Type</label>
                  <select value={form.type} onChange={(e) => updateField("type", e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none">
                    <option>Percentage</option>
                    <option>Fixed</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Discount Value *</label>
                  <input type="number" min="1" value={form.value} onChange={(e) => updateField("value", e.target.value)} placeholder="20" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Minimum Order (₹)</label>
                  <input type="number" min="0" value={form.minimum} onChange={(e) => updateField("minimum", e.target.value)} placeholder="999" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Usage Limit *</label>
                  <input type="number" min="1" value={form.limit} onChange={(e) => updateField("limit", e.target.value)} placeholder="100" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Expiry Date *</label>
                <input type="date" value={form.expiry} onChange={(e) => updateField("expiry", e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400" />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setShowModal(false)} className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={busy} className="disabled:opacity-50 flex-1 rounded-lg bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600">Create Coupon</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}