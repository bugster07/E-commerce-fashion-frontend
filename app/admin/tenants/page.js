
"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus, Pencil, Trash2, X, Store, Users, Globe, Eye } from "lucide-react";

const initialTenants = [
  { id: "1", name: "Urban Fashion Store", owner: "Aarav Sharma", email: "aarav@urbanfashion.com", phone: "+91 9876543210", domain: "urbanfashion.styla.com", plan: "Premium", status: "Active", created: "10 Dec 2026" },
  { id: "2", name: "Style Avenue", owner: "Priya Verma", email: "priya@styleavenue.com", phone: "+91 9876543211", domain: "styleavenue.styla.com", plan: "Business", status: "Active", created: "12 Dec 2026" },
  { id: "3", name: "Trendy Closet", owner: "Rahul Singh", email: "rahul@trendycloset.com", phone: "+91 9876543212", domain: "trendycloset.styla.com", plan: "Starter", status: "Pending", created: "15 Dec 2026" },
  { id: "4", name: "Modern Wear", owner: "Ananya Gupta", email: "ananya@modernwear.com", phone: "+91 9876543213", domain: "modernwear.styla.com", plan: "Business", status: "Inactive", created: "18 Dec 2026" },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function TenantsPage() {
  const [tenants, setTenants] = useState(initialTenants);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const empty = { name: "", owner: "", email: "", phone: "", domain: "", plan: "Starter", status: "Pending", created: "27 Dec 2026" };
  const [form, setForm] = useState(empty);

  const filtered = tenants.filter((t) =>
    `${t.name} ${t.owner} ${t.email} ${t.domain}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || t.status === filter)
  );

  const openModal = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : empty);
    setModal(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (editing) {
      setTenants((prev) => prev.map((t) => t.id === editing.id ? { ...form, id: t.id } : t));
    } else {
      setTenants((prev) => [...prev, { ...form, id: String(Date.now()) }]);
    }
    setModal(false);
  };

  const remove = (id) => {
    if (window.confirm("Delete this tenant record?")) setTenants((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Tenants</h1><p className="mt-1 text-sm text-gray-500">Manage organizations and stores registered on the Styla platform.</p></div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"><Plus size={17} /> Add Tenant</button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800"><strong>Preview Mode:</strong> Tenant records are sample frontend data. Creating a record here does not provision a real store or account.</div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat title="Total Tenants" value={tenants.length} icon={Store} />
        <Stat title="Active Tenants" value={tenants.filter((t) => t.status === "Active").length} icon={Users} />
        <Stat title="Pending Approval" value={tenants.filter((t) => t.status === "Pending").length} icon={Globe} />
        <Stat title="Inactive Tenants" value={tenants.filter((t) => t.status === "Inactive").length} icon={Store} />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div><h2 className="font-bold text-gray-900">All Tenants</h2><p className="mt-1 text-xs text-gray-500">{filtered.length} tenants found</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tenants..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-60" /></div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"><option>All</option><option>Active</option><option>Pending</option><option>Inactive</option></select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-4">Store / Tenant</th><th className="px-5 py-4">Owner</th><th className="px-5 py-4">Domain</th><th className="px-5 py-4">Plan</th><th className="px-5 py-4">Created</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600"><Store size={19} /></div><div><p className="text-sm font-semibold text-gray-900">{t.name}</p><p className="mt-1 text-xs text-gray-500">{t.email}</p></div></div></td>
                  <td className="px-5 py-4"><p className="text-sm font-medium text-gray-800">{t.owner}</p><p className="mt-1 text-xs text-gray-500">{t.phone}</p></td>
                  <td className="px-5 py-4 text-sm text-blue-600">{t.domain}</td>
                  <td className="px-5 py-4"><span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">{t.plan}</span></td>
                  <td className="px-5 py-4 text-sm text-gray-600">{t.created}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${t.status === "Active" ? "bg-green-50 text-green-700" : t.status === "Pending" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"}`}>{t.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-2">
                    <Link href={`/admin/tenants/${t.id}`} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100" title="View details"><Eye size={16} /></Link>
                    <button onClick={() => openModal(t)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" title="Edit"><Pencil size={16} /></button>
                    <button onClick={() => remove(t.id)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="7" className="p-10 text-center text-sm text-gray-500">No tenants found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">{editing ? "Edit Tenant" : "Add Tenant"}</h3><button type="button" onClick={() => setModal(false)} className="text-gray-400"><X size={20} /></button></div>
            {[["name", "Store / Organization Name"], ["owner", "Owner Name"], ["email", "Owner Email"], ["phone", "Phone Number"], ["domain", "Store Domain"]].map(([key, label]) => <div key={key}><label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label><input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={inputClass} /></div>)}
            <div><label className="mb-2 block text-sm font-semibold text-gray-700">Plan</label><select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} className={inputClass}><option>Starter</option><option>Business</option><option>Premium</option><option>Enterprise</option></select></div>
            <div><label className="mb-2 block text-sm font-semibold text-gray-700">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}><option>Pending</option><option>Active</option><option>Inactive</option></select></div>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm">Cancel</button><button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">Save Tenant</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value, icon: Icon }) {
  return <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm text-gray-500">{title}</p><Icon size={21} className="text-red-600" /></div><p className="mt-3 text-2xl font-bold text-gray-900">{value}</p></div>;
}
