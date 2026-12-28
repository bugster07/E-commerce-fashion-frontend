
"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Store, User, Mail, Phone, Globe, CalendarDays,
  ShieldCheck, Pencil, Save, X, CreditCard,
} from "lucide-react";

const tenantData = [
  {
    id: "1",
    name: "Urban Fashion Store",
    owner: "Aarav Sharma",
    email: "aarav@urbanfashion.com",
    phone: "+91 9876543210",
    domain: "urbanfashion.styla.com",
    plan: "Premium",
    status: "Active",
    created: "10 Dec 2026",
    country: "India",
    city: "Delhi",
    description: "A fashion and lifestyle online store.",
  },
  {
    id: "2",
    name: "Style Avenue",
    owner: "Priya Verma",
    email: "priya@styleavenue.com",
    phone: "+91 9876543211",
    domain: "styleavenue.styla.com",
    plan: "Business",
    status: "Active",
    created: "12 Dec 2026",
    country: "India",
    city: "Mumbai",
    description: "An online fashion retail store.",
  },
  {
    id: "3",
    name: "Trendy Closet",
    owner: "Rahul Singh",
    email: "rahul@trendycloset.com",
    phone: "+91 9876543212",
    domain: "trendycloset.styla.com",
    plan: "Starter",
    status: "Pending",
    created: "15 Dec 2026",
    country: "India",
    city: "Lucknow",
    description: "A new fashion store awaiting activation.",
  },
  {
    id: "4",
    name: "Modern Wear",
    owner: "Ananya Gupta",
    email: "ananya@modernwear.com",
    phone: "+91 9876543213",
    domain: "modernwear.styla.com",
    plan: "Business",
    status: "Inactive",
    created: "18 Dec 2026",
    country: "India",
    city: "Jaipur",
    description: "A fashion and apparel store.",
  },
];

const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function TenantDetailsPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const original = tenantData.find((t) => t.id === id);

  const [tenant, setTenant] = useState({ ...(original || tenantData[0]) });
  const [editing, setEditing] = useState(false);

  const update = (key, value) => {
    setTenant((prev) => ({ ...prev, [key]: value }));
  };

  const save = (e) => {
    e.preventDefault();
    setEditing(false);
    alert("Tenant details updated in preview mode.");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div>
        <Link href="/admin/tenants" className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600">
          <ArrowLeft size={16} /> Back to Tenants
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tenant Details</h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage organization and store information.
            </p>
          </div>

          {!editing ? (
            <button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
              <Pencil size={16} /> Edit Tenant
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => { setTenant({ ...(original || tenantData[0]) }); setEditing(false); }} className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm">
                Cancel
              </button>
              <button form="tenant-form" className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white">
                <Save size={16} /> Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <strong>Preview Mode:</strong> Tenant updates are temporary frontend state. No real tenant, domain or subscription is created or modified.
      </div>

      {!original && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No sample tenant exists for ID {id}. Showing a sample tenant record.
        </div>
      )}

      {/* Tenant Header */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Store size={38} strokeWidth={1.5} />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">{tenant.name}</h2>
            <p className="mt-1 text-sm text-gray-500">{tenant.domain}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                tenant.status === "Active"
                  ? "bg-green-50 text-green-700"
                  : tenant.status === "Pending"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-gray-100 text-gray-600"
              }`}>
                {tenant.status}
              </span>
              <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                {tenant.plan} Plan
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat icon={Store} title="Tenant Type" value="Store" />
        <Stat icon={CreditCard} title="Subscription Plan" value={tenant.plan} />
        <Stat icon={ShieldCheck} title="Account Status" value={tenant.status} />
      </div>

      {/* Editable Information */}
      <form id="tenant-form" onSubmit={save} className="space-y-6">
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <Heading icon={Store} title="Store Information" description="Organization and store details." />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Store Name">
              <input required disabled={!editing} value={tenant.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
            </Field>

            <Field label="Store Domain">
              <input required disabled={!editing} value={tenant.domain} onChange={(e) => update("domain", e.target.value)} className={inputClass} />
            </Field>

            <Field label="Country">
              <input disabled={!editing} value={tenant.country} onChange={(e) => update("country", e.target.value)} className={inputClass} />
            </Field>

            <Field label="City">
              <input disabled={!editing} value={tenant.city} onChange={(e) => update("city", e.target.value)} className={inputClass} />
            </Field>

            <div className="md:col-span-2">
              <Field label="Description">
                <textarea rows={3} disabled={!editing} value={tenant.description} onChange={(e) => update("description", e.target.value)} className={inputClass} />
              </Field>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <Heading icon={User} title="Owner Information" description="Primary tenant owner and contact details." />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Owner Name">
              <input required disabled={!editing} value={tenant.owner} onChange={(e) => update("owner", e.target.value)} className={inputClass} />
            </Field>

            <Field label="Owner Email">
              <input required type="email" disabled={!editing} value={tenant.email} onChange={(e) => update("email", e.target.value)} className={inputClass} />
            </Field>

            <Field label="Phone Number">
              <input disabled={!editing} value={tenant.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <Heading icon={CreditCard} title="Subscription & Status" description="Tenant plan and account status." />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Subscription Plan">
              <select disabled={!editing} value={tenant.plan} onChange={(e) => update("plan", e.target.value)} className={inputClass}>
                <option>Starter</option>
                <option>Business</option>
                <option>Premium</option>
                <option>Enterprise</option>
              </select>
            </Field>

            <Field label="Tenant Status">
              <select disabled={!editing} value={tenant.status} onChange={(e) => update("status", e.target.value)} className={inputClass}>
                <option>Pending</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </Field>
          </div>
        </section>
      </form>

      {/* Metadata */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <Heading icon={CalendarDays} title="Tenant Metadata" description="Basic tenant record information." />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Info icon={Globe} label="Tenant Domain" value={tenant.domain} />
          <Info icon={CalendarDays} label="Registration Date" value={tenant.created} />
          <Info icon={User} label="Tenant Owner" value={tenant.owner} />
          <Info icon={Mail} label="Contact Email" value={tenant.email} />
          <Info icon={Phone} label="Contact Phone" value={tenant.phone} />
          <Info icon={CreditCard} label="Current Plan" value={tenant.plan} />
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">{label}</label>
      {children}
    </div>
  );
}

function Heading({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="rounded-xl bg-red-50 p-2.5 text-red-600"><Icon size={20} /></div>
      <div><h2 className="font-bold text-gray-900">{title}</h2><p className="mt-1 text-xs text-gray-500">{description}</p></div>
    </div>
  );
}

function Stat({ icon: Icon, title, value }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between"><p className="text-sm text-gray-500">{title}</p><Icon size={21} className="text-red-600" /></div>
      <p className="mt-3 text-xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
      <Icon size={18} className="text-gray-400" />
      <div className="min-w-0"><p className="text-xs text-gray-500">{label}</p><p className="mt-1 break-all text-sm font-semibold text-gray-800">{value}</p></div>
    </div>
  );
}
