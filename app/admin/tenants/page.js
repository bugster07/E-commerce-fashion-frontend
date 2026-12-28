
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Pencil,
  X,
  Store,
  Users,
  Globe,
  Eye,
  Loader2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

const emptyForm = {
  name: "",
  slug: "",
  owner_first_name: "",
  owner_last_name: "",
  owner_email: "",
  owner_phone: "",
  owner_password: "",
  status: "active",
};

function getErrorMessage(error) {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  return "Something went wrong. Please try again.";
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const styles = {
    active: "bg-green-50 text-green-700",
    suspended: "bg-amber-50 text-amber-700",
    inactive: "bg-gray-100 text-gray-600",
  };

  const labels = {
    active: "Active",
    suspended: "Suspended",
    inactive: "Inactive",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.inactive
      }`}
    >
      {labels[status] || status || "Unknown"}
    </span>
  );
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const fetchTenants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/tenants/");

      setTenants(
        Array.isArray(response) ? response : response?.results || []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  const filtered = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch =
        `${tenant.name || ""} ${tenant.slug || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        filter === "All" || tenant.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [tenants, search, filter]);

  const activeCount = tenants.filter(
    (tenant) => tenant.status === "active"
  ).length;

  const suspendedCount = tenants.filter(
    (tenant) => tenant.status === "suspended"
  ).length;

  const inactiveCount = tenants.filter(
    (tenant) => tenant.status === "inactive"
  ).length;

  const openModal = (item = null) => {
    setError("");
    setEditing(item);

    if (item) {
      setForm({
        ...emptyForm,
        name: item.name || "",
        slug: item.slug || "",
        status: item.status || "active",
      });
    } else {
      setForm(emptyForm);
    }

    setModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModal(false);
    setEditing(null);
    setForm(emptyForm);
    setError("");
  };

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveTenant = async (event) => {
    event.preventDefault();
    setError("");

    const slug = form.slug.trim().toLowerCase();

    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
      setError(
        "Slug can contain only letters, numbers, hyphens and underscores."
      );
      return;
    }

    try {
      setSaving(true);

      if (editing) {
        await apiRequest(`/tenants/${editing.id}/`, {
          method: "PATCH",
          body: {
            name: form.name.trim(),
            slug,
            status: form.status,
          },
        });
      } else {
        const payload = {
          name: form.name.trim(),
          slug,
          owner_email: form.owner_email.trim(),
          owner_first_name: form.owner_first_name.trim(),
          owner_last_name: form.owner_last_name.trim(),
          owner_phone: form.owner_phone.trim(),
        };

        if (form.owner_password) {
          payload.owner_password = form.owner_password;
        }

        await apiRequest("/tenants/", {
          method: "POST",
          body: payload,
        });
      }

      closeModal();
      await fetchTenants();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Tenants
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage organizations and stores registered on the Styla platform.
          </p>
        </div>

        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus size={17} />
          Add Tenant
        </button>
      </div>

      {/* API Error */}
      {error && !modal && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Total Tenants"
          value={tenants.length}
          icon={Store}
        />
        <Stat
          title="Active Tenants"
          value={activeCount}
          icon={Users}
        />
        <Stat
          title="Suspended Tenants"
          value={suspendedCount}
          icon={Globe}
        />
        <Stat
          title="Inactive Tenants"
          value={inactiveCount}
          icon={Store}
        />
      </div>

      {/* Tenant Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div>
            <h2 className="font-bold text-gray-900">
              All Tenants
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filtered.length} tenants found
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
                placeholder="Search tenants..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-60"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            >
              <option value="All">All</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Store / Tenant</th>
                <th className="px-5 py-4">Tenant Slug</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-red-600" />
                    <p className="mt-2 text-sm text-gray-500">
                      Loading tenants...
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {filtered.map((tenant) => (
                    <tr key={tenant.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Store size={19} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {tenant.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              ID: {tenant.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2 text-sm text-blue-600">
                          <Globe size={15} />
                          {tenant.slug}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(tenant.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={tenant.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/tenants/${tenant.id}`}
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100"
                            title="View details"
                          >
                            <Eye size={16} />
                          </Link>

                          <button
                            onClick={() => openModal(tenant)}
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="p-10 text-center text-sm text-gray-500"
                      >
                        No tenants found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Tenant Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={saveTenant}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editing ? "Edit Tenant" : "Add Tenant"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {editing
                    ? "Update tenant information."
                    : "Register a new tenant and its owner account."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="text-gray-400"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <FormField label="Store / Organization Name">
              <input
                required
                maxLength={150}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={inputClass}
              />
            </FormField>

            <FormField label="Tenant Slug">
              <input
                required
                maxLength={50}
                pattern="[a-zA-Z0-9_-]+"
                placeholder="urban-fashion"
                value={form.slug}
                onChange={(e) =>
                  updateField(
                    "slug",
                    e.target.value.toLowerCase().replace(/\s+/g, "-")
                  )
                }
                className={inputClass}
              />
              <p className="mt-1 text-xs text-gray-400">
                Letters, numbers, hyphens and underscores only.
              </p>
            </FormField>

            {!editing && (
              <>
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="font-semibold text-gray-900">
                    Owner Information
                  </h4>
                  <p className="mt-1 text-xs text-gray-500">
                    Details for the initial tenant owner account.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Owner First Name">
                    <input
                      required
                      maxLength={100}
                      value={form.owner_first_name}
                      onChange={(e) =>
                        updateField("owner_first_name", e.target.value)
                      }
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Owner Last Name">
                    <input
                      maxLength={100}
                      value={form.owner_last_name}
                      onChange={(e) =>
                        updateField("owner_last_name", e.target.value)
                      }
                      className={inputClass}
                    />
                  </FormField>
                </div>

                <FormField label="Owner Email">
                  <input
                    required
                    type="email"
                    value={form.owner_email}
                    onChange={(e) =>
                      updateField("owner_email", e.target.value)
                    }
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Owner Phone">
                  <input
                    maxLength={15}
                    value={form.owner_phone}
                    onChange={(e) =>
                      updateField("owner_phone", e.target.value)
                    }
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Owner Password (Optional)">
                  <input
                    type="password"
                    value={form.owner_password}
                    onChange={(e) =>
                      updateField("owner_password", e.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter password if required"
                  />
                </FormField>
              </>
            )}

            {editing && (
              <FormField label="Tenant Status">
                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className={inputClass}
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="inactive">Inactive</option>
                </select>
              </FormField>
            )}

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {saving && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {saving
                  ? "Saving..."
                  : editing
                    ? "Update Tenant"
                    : "Create Tenant"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>
      {children}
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
      <p className="mt-3 text-2xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}
