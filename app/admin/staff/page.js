
"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus, Pencil, Trash2, X, Users, Shield, Mail, Eye } from "lucide-react";

const initialStaff = [
  { id: "1", name: "Aarav Sharma", email: "aarav@styla.com", phone: "+91 9876543210", role: "Admin", department: "Operations", status: "Active", joined: "10 Dec 2026" },
  { id: "2", name: "Priya Verma", email: "priya@styla.com", phone: "+91 9876543211", role: "Store Manager", department: "Store Operations", status: "Active", joined: "12 Dec 2026" },
  { id: "3", name: "Rahul Singh", email: "rahul@styla.com", phone: "+91 9876543212", role: "Product Manager", department: "Catalog", status: "Active", joined: "15 Dec 2026" },
  { id: "4", name: "Ananya Gupta", email: "ananya@styla.com", phone: "+91 9876543213", role: "Order Manager", department: "Orders", status: "Inactive", joined: "18 Dec 2026" },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function StaffPage() {
  const [staff, setStaff] = useState(initialStaff);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const empty = { name: "", email: "", phone: "", role: "Admin", department: "", status: "Active", joined: "27 Dec 2026" };
  const [form, setForm] = useState(empty);

  const filtered = staff.filter((s) =>
    `${s.name} ${s.email} ${s.role}`.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || s.status === filter)
  );

  const openModal = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : empty);
    setModal(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (editing) {
      setStaff((prev) => prev.map((s) => s.id === editing.id ? { ...form, id: s.id } : s));
    } else {
      setStaff((prev) => [...prev, { ...form, id: String(Date.now()) }]);
    }
    setModal(false);
  };

  const remove = (id) => {
    if (window.confirm("Delete this staff member?")) setStaff((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Staff Management</h1><p className="mt-1 text-sm text-gray-500">Manage platform staff members and their assigned roles.</p></div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"><Plus size={17} /> Add Staff</button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800"><strong>Preview Mode:</strong> Staff records are temporary frontend data. No account or invitation is actually created.</div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat title="Total Staff" value={staff.length} icon={Users} />
        <Stat title="Active Staff" value={staff.filter((s) => s.status === "Active").length} icon={Shield} />
        <Stat title="Inactive Staff" value={staff.filter((s) => s.status === "Inactive").length} icon={Mail} />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div><h2 className="font-bold text-gray-900">All Staff Members</h2><p className="mt-1 text-xs text-gray-500">{filtered.length} staff members found</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56" /></div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"><option>All</option><option>Active</option><option>Inactive</option></select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-4">Staff Member</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Department</th><th className="px-5 py-4">Joined</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600">{s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}</div><div><p className="text-sm font-semibold text-gray-900">{s.name}</p><p className="mt-1 text-xs text-gray-500">{s.email}</p></div></div></td>
                  <td className="px-5 py-4 text-sm text-gray-700">{s.role}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{s.department}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{s.joined}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{s.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-2">
                    <Link href={`/admin/staff/${s.id}`} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100" title="View details"><Eye size={16} /></Link>
                    <button onClick={() => openModal(s)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" title="Edit"><Pencil size={16} /></button>
                    <button onClick={() => remove(s.id)} className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="6" className="p-10 text-center text-sm text-gray-500">No staff members found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">{editing ? "Edit Staff Member" : "Add Staff Member"}</h3><button type="button" onClick={() => setModal(false)} className="text-gray-400"><X size={20} /></button></div>
            {[["name", "Full Name"], ["email", "Email Address"], ["phone", "Phone Number"], ["department", "Department"]].map(([key, label]) => <div key={key}><label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label><input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={inputClass} /></div>)}
            <div><label className="mb-2 block text-sm font-semibold text-gray-700">Role</label><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}><option>Admin</option><option>Store Manager</option><option>Product Manager</option><option>Order Manager</option><option>Support Staff</option></select></div>
            <div><label className="mb-2 block text-sm font-semibold text-gray-700">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}><option>Active</option><option>Inactive</option></select></div>
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm">Cancel</button><button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">Save Staff</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value, icon: Icon }) {
  return <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm text-gray-500">{title}</p><Icon size={21} className="text-red-600" /></div><p className="mt-3 text-2xl font-bold text-gray-900">{value}</p></div>;
}
