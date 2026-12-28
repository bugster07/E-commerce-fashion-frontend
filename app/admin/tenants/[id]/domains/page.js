
"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Globe, Plus, Search, Pencil, Trash2, X,
  CheckCircle2, Clock, Star, ShieldCheck, ExternalLink,
} from "lucide-react";

const initialDomains = [
  {
    id: 1,
    domain: "urbanfashion.styla.com",
    type: "Subdomain",
    status: "Verified",
    primary: true,
    ssl: "Active",
    created: "10 Dec 2026",
  },
  {
    id: 2,
    domain: "www.urbanfashion.com",
    type: "Custom Domain",
    status: "Pending",
    primary: false,
    ssl: "Pending",
    created: "15 Dec 2026",
  },
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

export default function TenantDomainsPage() {
  const params = useParams();
  const tenantId = params?.id;

  const [domains, setDomains] = useState(initialDomains);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const empty = {
    domain: "",
    type: "Custom Domain",
    status: "Pending",
    primary: false,
    ssl: "Pending",
    created: "27 Dec 2026",
  };

  const [form, setForm] = useState(empty);

  const filtered = domains.filter(
    (d) =>
      d.domain.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" || d.status === filter)
  );

  const openModal = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : empty);
    setModal(true);
  };

  const saveDomain = (e) => {
    e.preventDefault();

    const cleanDomain = form.domain.trim().toLowerCase();

    if (
      !/^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(cleanDomain)
    ) {
      alert("Please enter a valid domain, e.g. shop.example.com");
      return;
    }

    const duplicate = domains.some(
      (d) =>
        d.domain.toLowerCase() === cleanDomain &&
        d.id !== editing?.id
    );

    if (duplicate) {
      alert("This domain already exists.");
      return;
    }

    const updatedForm = { ...form, domain: cleanDomain };

    if (editing) {
      setDomains((prev) =>
        prev.map((d) =>
          d.id === editing.id ? { ...updatedForm, id: d.id } : d
        )
      );
    } else {
      setDomains((prev) => [
        ...prev,
        { ...updatedForm, id: Date.now() },
      ]);
    }

    if (updatedForm.primary) {
      setDomains((prev) =>
        prev.map((d) =>
          d.domain === cleanDomain
            ? { ...d, primary: true }
            : { ...d, primary: false }
        )
      );
    }

    setModal(false);
  };

  const setPrimary = (id) => {
    setDomains((prev) =>
      prev.map((d) => ({ ...d, primary: d.id === id }))
    );
  };

  const verifyDomain = (id) => {
    setDomains((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: "Verified", ssl: "Active" } : d
      )
    );
    alert("Domain marked as verified in preview mode.");
  };

  const removeDomain = (id) => {
    if (window.confirm("Are you sure you want to delete this domain?")) {
      setDomains((prev) => prev.filter((d) => d.id !== id));
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div>
        <Link
          href={`/admin/tenants/${tenantId}`}
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} /> Back to Tenant
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Domain Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage custom domains and subdomains for this tenant.
            </p>
          </div>

          <button
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={17} /> Add Domain
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <strong>Preview Mode:</strong> Domain verification, DNS checks and SSL
        activation are simulated. No actual domain configuration is performed.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          title="Total Domains"
          value={domains.length}
          icon={Globe}
        />
        <Stat
          title="Verified Domains"
          value={domains.filter((d) => d.status === "Verified").length}
          icon={CheckCircle2}
        />
        <Stat
          title="Pending Verification"
          value={domains.filter((d) => d.status === "Pending").length}
          icon={Clock}
        />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">Connected Domains</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filtered.length} domains found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search domains..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            >
              <option>All</option>
              <option>Verified</option>
              <option>Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Domain</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Verification</th>
                <th className="px-5 py-4">SSL</th>
                <th className="px-5 py-4">Added On</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Globe size={17} className="text-gray-400" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {d.domain}
                        </p>
                        {d.primary && (
                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                            <Star size={12} fill="currentColor" />
                            Primary Domain
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {d.type}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        d.status === "Verified"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        d.ssl === "Active"
                          ? "text-green-700"
                          : "text-amber-700"
                      }`}
                    >
                      <ShieldCheck size={15} /> {d.ssl}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {d.created}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {!d.primary && d.status === "Verified" && (
                        <button
                          onClick={() => setPrimary(d.id)}
                          title="Set as primary"
                          className="rounded-lg border border-gray-200 p-2 text-amber-600 hover:bg-amber-50"
                        >
                          <Star size={16} />
                        </button>
                      )}

                      {d.status === "Pending" && (
                        <button
                          onClick={() => verifyDomain(d.id)}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-50"
                        >
                          Verify
                        </button>
                      )}

                      <button
                        onClick={() => openModal(d)}
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => removeDomain(d.id)}
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-sm text-gray-500">
                    No domains found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={saveDomain}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Domain" : "Add New Domain"}
              </h3>
              <button type="button" onClick={() => setModal(false)}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Domain Name
              </label>
              <input
                required
                placeholder="shop.example.com"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Domain Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputClass}
              >
                <option>Custom Domain</option>
                <option>Subdomain</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Verification Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              >
                <option>Pending</option>
                <option>Verified</option>
              </select>
            </div>

            <label className="flex items-center gap-3 rounded-xl bg-gray-50 p-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.primary}
                onChange={(e) => setForm({ ...form, primary: e.target.checked })}
                className="h-4 w-4 accent-red-600"
              />
              Set as primary domain
            </label>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModal(false)}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
              >
                Cancel
              </button>
              <button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">
                Save Domain
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <Icon size={21} className="text-red-600" />
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
