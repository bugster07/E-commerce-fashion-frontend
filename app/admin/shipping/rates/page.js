
"use client";

import { useState } from "react";
import {
  Search, Plus, Pencil, Trash2, X, IndianRupee, MapPin,
} from "lucide-react";

const initialRates = [
  { id: 1, name: "Standard - Local", method: "Standard Delivery", zone: "Local Zone", minWeight: 0, maxWeight: 2, price: 50, extra: 20, status: "Active" },
  { id: 2, name: "Standard - National", method: "Standard Delivery", zone: "National Zone", minWeight: 0, maxWeight: 5, price: 100, extra: 30, status: "Active" },
  { id: 3, name: "Express - Metro", method: "Express Delivery", zone: "Metro Cities", minWeight: 0, maxWeight: 2, price: 150, extra: 40, status: "Active" },
  { id: 4, name: "Same Day - Local", method: "Same Day Delivery", zone: "Local Zone", minWeight: 0, maxWeight: 3, price: 200, extra: 50, status: "Inactive" },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function ShippingRatesPage() {
  const [rates, setRates] = useState(initialRates);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const empty = { name: "", method: "Standard Delivery", zone: "Local Zone", minWeight: 0, maxWeight: 2, price: 50, extra: 20, status: "Active" };
  const [form, setForm] = useState(empty);

  const filtered = rates.filter((r) =>
    `${r.name} ${r.method} ${r.zone}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || r.status === filter)
  );

  const openModal = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : empty);
    setModal(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (Number(form.maxWeight) <= Number(form.minWeight)) {
      alert("Maximum weight must be greater than minimum weight.");
      return;
    }
    if (editing) {
      setRates((prev) => prev.map((r) => r.id === editing.id ? { ...form, id: r.id } : r));
    } else {
      setRates((prev) => [...prev, { ...form, id: Date.now() }]);
    }
    setModal(false);
  };

  const remove = (id) => {
    if (window.confirm("Delete this shipping rate?")) setRates((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Shipping Rates</h1><p className="mt-1 text-sm text-gray-500">Configure delivery charges based on zones and package weight.</p></div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"><Plus size={17} /> Add Rate</button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800"><strong>Preview Mode:</strong> Rate changes are temporary frontend state.</div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><p className="text-sm text-gray-500">Total Rate Rules</p><p className="mt-2 text-2xl font-bold">{rates.length}</p></div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><p className="text-sm text-gray-500">Active Rates</p><p className="mt-2 text-2xl font-bold text-green-600">{rates.filter((r) => r.status === "Active").length}</p></div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><p className="text-sm text-gray-500">Starting Rate</p><p className="mt-2 text-2xl font-bold">₹{Math.min(...rates.map((r) => Number(r.price)))}</p></div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div><h2 className="font-bold text-gray-900">All Shipping Rates</h2><p className="mt-1 text-xs text-gray-500">{filtered.length} rates found</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search rates..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56" /></div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"><option>All</option><option>Active</option><option>Inactive</option></select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-4">Rate Name</th><th className="px-5 py-4">Method</th><th className="px-5 py-4">Zone</th><th className="px-5 py-4">Weight Range</th><th className="px-5 py-4">Base Rate</th><th className="px-5 py-4">Extra / KG</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">{r.name}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{r.method}</td>
                  <td className="px-5 py-4"><span className="inline-flex items-center gap-1 text-sm text-gray-600"><MapPin size={14} />{r.zone}</span></td>
                  <td className="px-5 py-4 text-sm text-gray-600">{r.minWeight}–{r.maxWeight} kg</td>
                  <td className="px-5 py-4 text-sm font-semibold">₹{r.price}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">₹{r.extra}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${r.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{r.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={() => openModal(r)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Pencil size={16} /></button><button onClick={() => remove(r.id)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="8" className="p-10 text-center text-sm text-gray-500">No shipping rates found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">{editing ? "Edit Shipping Rate" : "Add Shipping Rate"}</h3><button type="button" onClick={() => setModal(false)} className="text-gray-400"><X size={20} /></button></div>
            <Field label="Rate Name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} /></Field>
            <Field label="Shipping Method"><select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className={inputClass}><option>Standard Delivery</option><option>Express Delivery</option><option>Same Day Delivery</option><option>Free Shipping</option></select></Field>
            <Field label="Shipping Zone"><select value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} className={inputClass}><option>Local Zone</option><option>National Zone</option><option>Metro Cities</option><option>Remote Zone</option></select></Field>
            <div className="grid grid-cols-2 gap-3">
              {[["minWeight", "Minimum Weight (kg)"], ["maxWeight", "Maximum Weight (kg)"], ["price", "Base Rate (₹)"], ["extra", "Extra / KG (₹)"]].map(([key, label]) => <Field key={key} label={label}><input type="number" min="0" step="0.1" required value={form[key]} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })} className={inputClass} /></Field>)}
            </div>
            <Field label="Status"><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}><option>Active</option><option>Inactive</option></select></Field>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm">Cancel</button><button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">Save Rate</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return <div><label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>{children}</div>;
}
