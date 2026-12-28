
"use client";

import { useState } from "react";
import {
  Search, Plus, Pencil, Trash2, X, Truck, Clock, Package,
} from "lucide-react";

const initialMethods = [
  { id: 1, name: "Standard Delivery", code: "STANDARD", description: "Regular doorstep delivery.", carrier: "Standard Carrier", delivery: "5-7 days", price: 50, status: "Active" },
  { id: 2, name: "Express Delivery", code: "EXPRESS", description: "Faster delivery for urgent orders.", carrier: "Express Carrier", delivery: "2-3 days", price: 120, status: "Active" },
  { id: 3, name: "Same Day Delivery", code: "SAME_DAY", description: "Delivery on the same day.", carrier: "Local Delivery", delivery: "Same day", price: 200, status: "Active" },
  { id: 4, name: "Free Shipping", code: "FREE", description: "Free delivery on eligible orders.", carrier: "Standard Carrier", delivery: "5-7 days", price: 0, status: "Inactive" },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function ShippingMethodsPage() {
  const [methods, setMethods] = useState(initialMethods);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const empty = { name: "", code: "", description: "", carrier: "", delivery: "", price: 0, status: "Active" };
  const [form, setForm] = useState(empty);

  const filtered = methods.filter((m) =>
    `${m.name} ${m.code} ${m.carrier}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || m.status === filter)
  );

  const openModal = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : empty);
    setModal(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (editing) {
      setMethods((prev) => prev.map((m) => m.id === editing.id ? { ...form, id: m.id } : m));
    } else {
      setMethods((prev) => [...prev, { ...form, id: Date.now() }]);
    }
    setModal(false);
  };

  const remove = (id) => {
    if (window.confirm("Delete this shipping method?")) {
      setMethods((prev) => prev.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shipping Methods</h1>
          <p className="mt-1 text-sm text-gray-500">Configure delivery methods available on the platform.</p>
        </div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Plus size={17} /> Add Method
        </button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <strong>Preview Mode:</strong> Changes are temporary frontend state and are not saved to the backend.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat title="Total Methods" value={methods.length} icon={Truck} />
        <Stat title="Active Methods" value={methods.filter((m) => m.status === "Active").length} icon={Package} />
        <Stat title="Inactive Methods" value={methods.filter((m) => m.status === "Inactive").length} icon={Clock} />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div>
            <h2 className="font-bold text-gray-900">All Shipping Methods</h2>
            <p className="mt-1 text-xs text-gray-500">{filtered.length} methods found</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search methods..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56" />
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm">
              <option>All</option><option>Active</option><option>Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Method</th><th className="px-5 py-4">Code</th><th className="px-5 py-4">Carrier</th><th className="px-5 py-4">Delivery Time</th><th className="px-5 py-4">Price</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4"><p className="text-sm font-semibold text-gray-900">{m.name}</p><p className="mt-1 text-xs text-gray-500">{m.description}</p></td>
                  <td className="px-5 py-4"><code className="rounded bg-gray-100 px-2 py-1 text-xs">{m.code}</code></td>
                  <td className="px-5 py-4 text-sm text-gray-600">{m.carrier}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{m.delivery}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-800">₹{m.price}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${m.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{m.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-2">
                    <button onClick={() => openModal(m)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Pencil size={16} /></button>
                    <button onClick={() => remove(m.id)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="7" className="p-10 text-center text-sm text-gray-500">No shipping methods found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">{editing ? "Edit Method" : "Add Shipping Method"}</h3>
              <button type="button" onClick={() => setModal(false)} className="text-gray-400"><X size={20} /></button>
            </div>
            {[
              ["name", "Method Name"], ["code", "Method Code"], ["carrier", "Carrier"], ["delivery", "Estimated Delivery"],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>
                <input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={inputClass} />
              </div>
            ))}
            <div><label className="mb-2 block text-sm font-semibold text-gray-700">Description</label><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="mb-2 block text-sm font-semibold text-gray-700">Price (₹)</label><input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className={inputClass} /></div>
              <div><label className="mb-2 block text-sm font-semibold text-gray-700">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}><option>Active</option><option>Inactive</option></select></div>
            </div>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm">Cancel</button><button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">Save Method</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value, icon: Icon }) {
  return <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm text-gray-500">{title}</p><Icon size={21} className="text-red-600" /></div><p className="mt-3 text-2xl font-bold text-gray-900">{value}</p></div>;
}
