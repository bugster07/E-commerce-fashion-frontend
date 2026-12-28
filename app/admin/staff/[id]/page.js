
"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, User, Mail, Phone, Shield, Building2, CalendarDays, Pencil, Save, X } from "lucide-react";

const staffData = [
  { id: "1", name: "Aarav Sharma", email: "aarav@styla.com", phone: "+91 9876543210", role: "Admin", department: "Operations", status: "Active", joined: "10 Dec 2026", bio: "Responsible for platform operations and administration." },
  { id: "2", name: "Priya Verma", email: "priya@styla.com", phone: "+91 9876543211", role: "Store Manager", department: "Store Operations", status: "Active", joined: "12 Dec 2026", bio: "Manages store operations and daily activities." },
  { id: "3", name: "Rahul Singh", email: "rahul@styla.com", phone: "+91 9876543212", role: "Product Manager", department: "Catalog", status: "Active", joined: "15 Dec 2026", bio: "Responsible for product catalogue management." },
  { id: "4", name: "Ananya Gupta", email: "ananya@styla.com", phone: "+91 9876543213", role: "Order Manager", department: "Orders", status: "Inactive", joined: "18 Dec 2026", bio: "Manages order processing and coordination." },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function StaffDetailsPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const original = staffData.find((s) => s.id === id);
  const [staff, setStaff] = useState({ ...(original || staffData[0]) });
  const [editing, setEditing] = useState(false);

  const update = (key, value) => setStaff((prev) => ({ ...prev, [key]: value }));

  const save = (e) => {
    e.preventDefault();
    setEditing(false);
    alert("Staff details updated in preview mode.");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div>
        <Link href="/admin/staff" className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"><ArrowLeft size={16} /> Back to Staff</Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-2xl font-bold text-gray-900">Staff Details</h1><p className="mt-1 text-sm text-gray-500">View and manage staff account information.</p></div>
          {!editing ? <button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white"><Pencil size={16} /> Edit Staff</button> : <div className="flex gap-2"><button onClick={() => { setStaff({ ...(original || staffData[0]) }); setEditing(false); }} className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm">Cancel</button><button form="staff-form" className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white"><Save size={16} /> Save</button></div>}
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800"><strong>Preview Mode:</strong> Changes are temporary and no staff account is created or modified on the server.</div>

      {!original && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">No sample staff record exists for ID {id}. Showing a sample record.</div>}

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-2xl font-bold text-red-600">{staff.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}</div>
          <div className="flex-1"><h2 className="text-xl font-bold text-gray-900">{staff.name}</h2><p className="mt-1 text-sm text-gray-500">{staff.role} · {staff.department}</p><span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${staff.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{staff.status}</span></div>
        </div>
      </section>

      <form id="staff-form" onSubmit={save} className="space-y-6">
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3"><div className="rounded-xl bg-red-50 p-2.5 text-red-600"><User size={20} /></div><div><h2 className="font-bold text-gray-900">Personal Information</h2><p className="text-xs text-gray-500">Staff member contact details.</p></div></div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Full Name"><input required disabled={!editing} value={staff.name} onChange={(e) => update("name", e.target.value)} className={inputClass} /></Field>
            <Field label="Email Address"><input required type="email" disabled={!editing} value={staff.email} onChange={(e) => update("email", e.target.value)} className={inputClass} /></Field>
            <Field label="Phone Number"><input disabled={!editing} value={staff.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} /></Field>
            <Field label="Department"><input disabled={!editing} value={staff.department} onChange={(e) => update("department", e.target.value)} className={inputClass} /></Field>
            <Field label="Role"><select disabled={!editing} value={staff.role} onChange={(e) => update("role", e.target.value)} className={inputClass}><option>Admin</option><option>Store Manager</option><option>Product Manager</option><option>Order Manager</option><option>Support Staff</option></select></Field>
            <Field label="Account Status"><select disabled={!editing} value={staff.status} onChange={(e) => update("status", e.target.value)} className={inputClass}><option>Active</option><option>Inactive</option></select></Field>
            <div className="md:col-span-2"><Field label="About"><textarea rows={3} disabled={!editing} value={staff.bio} onChange={(e) => update("bio", e.target.value)} className={inputClass} /></Field></div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3"><div className="rounded-xl bg-blue-50 p-2.5 text-blue-600"><Shield size={20} /></div><div><h2 className="font-bold text-gray-900">Account Information</h2><p className="text-xs text-gray-500">Staff account metadata.</p></div></div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Info icon={Shield} label="Assigned Role" value={staff.role} />
            <Info icon={Building2} label="Department" value={staff.department} />
            <Info icon={CalendarDays} label="Joined Date" value={staff.joined} />
            <Info icon={Mail} label="Account Email" value={staff.email} />
          </div>
        </section>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return <div><label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>{children}</div>;
}

function Info({ icon: Icon, label, value }) {
  return <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4"><Icon size={19} className="text-gray-400" /><div><p className="text-xs text-gray-500">{label}</p><p className="mt-1 text-sm font-semibold text-gray-800">{value}</p></div></div>;
}
