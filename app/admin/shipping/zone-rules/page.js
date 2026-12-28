
"use client";

import { useState } from "react";
import {
  Search, Plus, Pencil, Trash2, X, MapPin, Route,
} from "lucide-react";

const initialRules = [
  { id: 1, name: "Local Standard Rule", zone: "Local Zone", method: "Standard Delivery", minOrder: 0, maxOrder: 10000, charge: 50, status: "Active" },
  { id: 2, name: "Metro Express Rule", zone: "Metro Cities", method: "Express Delivery", minOrder: 500, maxOrder: 20000, charge: 120, status: "Active" },
  { id: 3, name: "National Shipping Rule", zone: "National Zone", method: "Standard Delivery", minOrder: 0, maxOrder: 50000, charge: 100, status: "Active" },
  { id: 4, name: "Remote Area Rule", zone: "Remote Zone", method: "Standard Delivery", minOrder: 1000, maxOrder: 30000, charge: 180, status: "Inactive" },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function ZoneRulesPage() {
  const [rules, setRules] = useState(initialRules);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const empty = { name: "", zone: "Local Zone", method: "Standard Delivery", minOrder: 0, maxOrder: 10000, charge: 50, status: "Active" };
  const [form, setForm] = useState(empty);

  const filtered = rules.filter((r) =>
    `${r.name} ${r.zone} ${r.method}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || r.status === filter)
  );

  const openModal = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : empty);
    setModal(true);
  };

  const save = (e) => {
    e.preventDefault();

    if (Number(form.maxOrder) < Number(form.minOrder)) {
      alert("Maximum order value must be greater than or equal to minimum order value.");
      return;
    }

    if (editing) {
      setRules((prev) => prev.map((r) => r.id === editing.id ? { ...form, id: r.id } : r));
    } else {
      setRules((prev) => [...prev, { ...form, id: Date.now() }]);
    }

    setModal(false);
  };

  const remove = (id) => {
    if (window.confirm("Delete this zone rule?")) {
      setRules((prev) => prev.filter((r) => r.id !== id));
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shipping Zone Rules</h1>
          <p className="mt-1 text-sm text-gray-500">Define shipping conditions and delivery charges for each zone.</p>
        </div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Plus size={17} /> Add Zone Rule
        </button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <strong>Preview Mode:</strong> Rules are stored in temporary frontend state only.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat title="Total Rules" value={rules.length} />
        <Stat title="Active Rules" value={rules.filter((r) => r.status === "Active").length} />
        <Stat title="Inactive Rules" value={rules.filter((r) => r.status === "Inactive").length} />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">All Zone Rules</h2>
            <p className="mt-1 text-xs text-gray-500">{filtered.length} rules found</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search rules..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56" />
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm">
              <option>All</option><option>Active</option><option>Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Rule Name</th>
                <th className="px-5 py-4">Zone</th>
                <th className="px-5 py-4">Method</th>
                <th className="px-5 py-4">Order Value Range</th>
                <th className="px-5 py-4">Shipping Charge</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">{r.name}</td>
                  <td className="px-5 py-4 text-sm text-gray-600"><span className="inline-flex items-center gap-1"><MapPin size={14} />{r.zone}</span></td>
                  <td className="px-5 py-4 text-sm text-gray-600">{r.method}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">₹{r.minOrder.toLocaleString("en-IN")} – ₹{r.maxOrder.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-800">₹{r.charge}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${r.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{r.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-2">
                    <button onClick={() => openModal(r)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Pencil size={16} /></button>
                    <button onClick={() => remove(r.id)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="7" className="p-10 text-center text-sm text-gray-500">No zone rules found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">{editing ? "Edit Zone Rule" : "Add Zone Rule"}</h3>
              <button type="button" onClick={() => setModal(false)} className="text-gray-400"><X size={20} /></button>
            </div>

            <Field label="Rule Name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} /></Field>
            <Field label="Shipping Zone"><select value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} className={inputClass}><option>Local Zone</option><option>National Zone</option><option>Metro Cities</option><option>Remote Zone</option></select></Field>
            <Field label="Shipping Method"><select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className={inputClass}><option>Standard Delivery</option><option>Express Delivery</option><option>Same Day Delivery</option><option>Free Shipping</option></select></Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Minimum Order (₹)"><input type="number" min="0" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} className={inputClass} /></Field>
              <Field label="Maximum Order (₹)"><input type="number" min="0" value={form.maxOrder} onChange={(e) => setForm({ ...form, maxOrder: Number(e.target.value) })} className={inputClass} /></Field>
            </div>

            <Field label="Shipping Charge (₹)"><input type="number" min="0" value={form.charge} onChange={(e) => setForm({ ...form, charge: Number(e.target.value) })} className={inputClass} /></Field>
            <Field label="Status"><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}><option>Active</option><option>Inactive</option></select></Field>

            <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm">Cancel</button><button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">Save Rule</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return <div><label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>{children}</div>;
}

function Stat({ title, value }) {
  return <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><p className="text-sm text-gray-500">{title}</p><p className="mt-2 text-2xl font-bold text-gray-900">{value}</p></div>;
}
