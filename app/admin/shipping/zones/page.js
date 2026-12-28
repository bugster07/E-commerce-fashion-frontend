
"use client";

import { useState } from "react";
import {
  Search, Plus, Pencil, Trash2, X, MapPin, Globe,
} from "lucide-react";

const initialZones = [
  { id: 1, name: "Local Zone", code: "LOCAL", countries: "India", states: "Uttar Pradesh", cities: "Jhansi, Lucknow", pincodes: "284001, 226001", status: "Active" },
  { id: 2, name: "Metro Cities", code: "METRO", countries: "India", states: "Delhi, Maharashtra, Karnataka", cities: "Delhi, Mumbai, Bengaluru", pincodes: "110001, 400001", status: "Active" },
  { id: 3, name: "National Zone", code: "NATIONAL", countries: "India", states: "All States", cities: "All Cities", pincodes: "All Serviceable PINs", status: "Active" },
  { id: 4, name: "Remote Zone", code: "REMOTE", countries: "India", states: "Selected Regions", cities: "Remote Locations", pincodes: "Selected PINs", status: "Inactive" },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function ShippingZonesPage() {
  const [zones, setZones] = useState(initialZones);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const empty = { name: "", code: "", countries: "India", states: "", cities: "", pincodes: "", status: "Active" };
  const [form, setForm] = useState(empty);

  const filtered = zones.filter((z) =>
    `${z.name} ${z.code} ${z.states} ${z.cities}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || z.status === filter)
  );

  const openModal = (zone = null) => {
    setEditing(zone);
    setForm(zone ? { ...zone } : empty);
    setModal(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (editing) {
      setZones((prev) => prev.map((z) => z.id === editing.id ? { ...form, id: z.id } : z));
    } else {
      setZones((prev) => [...prev, { ...form, id: Date.now() }]);
    }
    setModal(false);
  };

  const remove = (id) => {
    if (window.confirm("Delete this shipping zone?")) {
      setZones((prev) => prev.filter((z) => z.id !== id));
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Shipping Zones</h1><p className="mt-1 text-sm text-gray-500">Manage geographical regions supported for delivery.</p></div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"><Plus size={17} /> Add Zone</button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800"><strong>Preview Mode:</strong> Zone records are temporary frontend data.</div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat title="Total Zones" value={zones.length} />
        <Stat title="Active Zones" value={zones.filter((z) => z.status === "Active").length} />
        <Stat title="Inactive Zones" value={zones.filter((z) => z.status === "Inactive").length} />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div><h2 className="font-bold text-gray-900">All Shipping Zones</h2><p className="mt-1 text-xs text-gray-500">{filtered.length} zones found</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search zones..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56" /></div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"><option>All</option><option>Active</option><option>Inactive</option></select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-4">Zone</th><th className="px-5 py-4">Country</th><th className="px-5 py-4">States</th><th className="px-5 py-4">Cities</th><th className="px-5 py-4">PIN Codes</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((z) => (
                <tr key={z.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4"><p className="text-sm font-semibold text-gray-900">{z.name}</p><code className="mt-1 inline-block text-xs text-gray-500">{z.code}</code></td>
                  <td className="px-5 py-4 text-sm text-gray-600">{z.countries}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{z.states}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{z.cities}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{z.pincodes}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${z.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{z.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={() => openModal(z)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Pencil size={16} /></button><button onClick={() => remove(z.id)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="7" className="p-10 text-center text-sm text-gray-500">No shipping zones found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">{editing ? "Edit Zone" : "Add Shipping Zone"}</h3><button type="button" onClick={() => setModal(false)} className="text-gray-400"><X size={20} /></button></div>
            {[
              ["name", "Zone Name"], ["code", "Zone Code"], ["countries", "Country"], ["states", "States (comma separated)"], ["cities", "Cities (comma separated)"], ["pincodes", "PIN Codes (comma separated)"],
            ].map(([key, label]) => <div key={key}><label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label><input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={inputClass} /></div>)}
            <div><label className="mb-2 block text-sm font-semibold text-gray-700">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}><option>Active</option><option>Inactive</option></select></div>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm">Cancel</button><button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">Save Zone</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value }) {
  return <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm text-gray-500">{title}</p><Globe size={20} className="text-red-600" /></div><p className="mt-3 text-2xl font-bold text-gray-900">{value}</p></div>;
}
