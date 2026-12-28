
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Globe,
  CalendarDays,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400 disabled:bg-gray-50 disabled:text-gray-600";

const emptyTenant = {
  name: "",
  slug: "",
  status: "active",
  created_at: "",
  updated_at: "",
};

function getErrorMessage(error) {
  if (typeof error === "string") return error;
  return error?.message || "Something went wrong. Please try again.";
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

export default function TenantDetailsPage() {
  const params = useParams();
  const id = String(params?.id || "");

  const [tenant, setTenant] = useState(emptyTenant);
  const [form, setForm] = useState(emptyTenant);

  const [domains, setDomains] = useState([]);

  const [loading, setLoading] = useState(true);
  const [domainsLoading, setDomainsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [domainSaving, setDomainSaving] = useState(false);

  const [editing, setEditing] = useState(false);
  const [showDomainForm, setShowDomainForm] = useState(false);

  const [newDomain, setNewDomain] = useState("");
  const [newDomainPrimary, setNewDomainPrimary] = useState(false);

  const [error, setError] = useState("");
  const [domainError, setDomainError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTenant = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(`/tenants/${id}/`);

      setTenant(response);
      setForm({
        name: response?.name || "",
        slug: response?.slug || "",
        status: response?.status || "active",
        created_at: response?.created_at || "",
        updated_at: response?.updated_at || "",
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchDomains = useCallback(async () => {
    if (!id) return;

    try {
      setDomainsLoading(true);
      setDomainError("");

      const response = await apiRequest(`/tenants/${id}/domains/`);

      setDomains(Array.isArray(response) ? response : response?.results || []);
    } catch (err) {
      setDomainError(getErrorMessage(err));
    } finally {
      setDomainsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTenant();
    fetchDomains();
  }, [fetchTenant, fetchDomains]);

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveTenant = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const slug = form.slug.trim().toLowerCase();

    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
      setError(
        "Slug can contain only letters, numbers, hyphens and underscores."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await apiRequest(`/tenants/${id}/`, {
        method: "PATCH",
        body: {
          name: form.name.trim(),
          slug,
          status: form.status,
        },
      });

      setTenant(response);
      setForm({
        name: response?.name || "",
        slug: response?.slug || "",
        status: response?.status || "active",
        created_at: response?.created_at || "",
        updated_at: response?.updated_at || "",
      });

      setEditing(false);
      setSuccess("Tenant details updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    setForm({
      name: tenant.name || "",
      slug: tenant.slug || "",
      status: tenant.status || "active",
      created_at: tenant.created_at || "",
      updated_at: tenant.updated_at || "",
    });

    setEditing(false);
    setError("");
  };

  const addDomain = async (event) => {
    event.preventDefault();

    setDomainError("");
    setSuccess("");

    if (!newDomain.trim()) {
      setDomainError("Please enter a domain.");
      return;
    }

    try {
      setDomainSaving(true);

      await apiRequest(`/tenants/${id}/domains/`, {
        method: "POST",
        body: {
          domain: newDomain.trim(),
          is_primary: newDomainPrimary,
        },
      });

      setNewDomain("");
      setNewDomainPrimary(false);
      setShowDomainForm(false);

      await fetchDomains();

      setSuccess("Domain added successfully.");
    } catch (err) {
      setDomainError(getErrorMessage(err));
    } finally {
      setDomainSaving(false);
    }
  };

  const updatePrimaryDomain = async (domain) => {
    setDomainError("");
    setSuccess("");

    try {
      await apiRequest(`/tenants/${id}/domains/${domain.id}/`, {
        method: "PATCH",
        body: {
          is_primary: true,
        },
      });

      await fetchDomains();
      setSuccess("Primary domain updated.");
    } catch (err) {
      setDomainError(getErrorMessage(err));
    }
  };

  const removeDomain = async (domain) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${domain.domain}?`
    );

    if (!confirmed) return;

    setDomainError("");
    setSuccess("");

    try {
      await apiRequest(`/tenants/${id}/domains/${domain.id}/`, {
        method: "DELETE",
      });

      await fetchDomains();
      setSuccess("Domain removed successfully.");
    } catch (err) {
      setDomainError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-red-600" size={32} />
          <p className="mt-3 text-sm text-gray-500">
            Loading tenant details...
          </p>
        </div>
      </div>
    );
  }

  if (error && !tenant.id) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Link
          href="/admin/tenants"
          className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Tenants
        </Link>

        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto text-red-500" size={32} />
          <h2 className="mt-3 font-bold text-gray-900">
            Unable to load tenant
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>

          <button
            onClick={fetchTenant}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <Link
          href="/admin/tenants"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Tenants
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Tenant Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage organization and store information.
            </p>
          </div>

          {!editing ? (
            <button
              onClick={() => {
                setEditing(true);
                setError("");
                setSuccess("");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Pencil size={16} />
              Edit Tenant
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={cancelEditing}
                disabled={saving}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm"
              >
                Cancel
              </button>

              <button
                form="tenant-form"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <Notice type="error" message={error} onClose={() => setError("")} />
      )}

      {success && (
        <Notice
          type="success"
          message={success}
          onClose={() => setSuccess("")}
        />
      )}

      {/* Tenant Header */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Store size={38} strokeWidth={1.5} />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">
              {tenant.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {tenant.slug}
            </p>

            <div className="mt-3">
              <StatusBadge status={tenant.status} />
            </div>
          </div>

          <div className="rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-xs text-gray-500">Tenant ID</p>
            <p className="mt-1 break-all text-sm font-semibold text-gray-800">
              {tenant.id}
            </p>
          </div>
        </div>
      </section>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          icon={Store}
          title="Organization"
          value={tenant.name || "—"}
        />

        <Stat
          icon={Globe}
          title="Registered Domains"
          value={domains.length}
        />

        <Stat
          icon={ShieldCheck}
          title="Account Status"
          value={
            tenant.status
              ? tenant.status.charAt(0).toUpperCase() +
                tenant.status.slice(1)
              : "—"
          }
        />
      </div>

      {/* Editable Tenant Information */}
      <form
        id="tenant-form"
        onSubmit={saveTenant}
        className="space-y-6"
      >
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <Heading
            icon={Store}
            title="Tenant Information"
            description="Organization identity and account details."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Organization Name">
              <input
                required
                maxLength={150}
                disabled={!editing}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Tenant Slug">
              <input
                required
                maxLength={50}
                disabled={!editing}
                value={form.slug}
                onChange={(e) =>
                  updateField(
                    "slug",
                    e.target.value.toLowerCase().replace(/\s+/g, "-")
                  )
                }
                className={inputClass}
              />
            </Field>

            <Field label="Tenant Status">
              <select
                disabled={!editing}
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>

            <Field label="Tenant ID">
              <input
                disabled
                value={tenant.id || ""}
                className={inputClass}
              />
            </Field>
          </div>
        </section>
      </form>

      {/* Domain Management */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Heading
            icon={Globe}
            title="Domain Management"
            description="Manage domains connected to this tenant."
          />

          <button
            onClick={() => {
              setShowDomainForm((previous) => !previous);
              setDomainError("");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            {showDomainForm ? <X size={16} /> : <Plus size={16} />}
            {showDomainForm ? "Cancel" : "Add Domain"}
          </button>
        </div>

        {domainError && (
          <Notice
            type="error"
            message={domainError}
            onClose={() => setDomainError("")}
          />
        )}

        {/* Add Domain Form */}
        {showDomainForm && (
          <form
            onSubmit={addDomain}
            className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Domain Name">
                <input
                  required
                  maxLength={255}
                  placeholder="example.com"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  className={inputClass}
                />
              </Field>

              <div className="flex items-center gap-3 pt-7">
                <input
                  id="primary-domain"
                  type="checkbox"
                  checked={newDomainPrimary}
                  onChange={(e) => setNewDomainPrimary(e.target.checked)}
                  className="h-4 w-4 accent-red-600"
                />
                <label
                  htmlFor="primary-domain"
                  className="text-sm font-medium text-gray-700"
                >
                  Set as primary domain
                </label>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={domainSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {domainSaving && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {domainSaving ? "Adding..." : "Add Domain"}
              </button>
            </div>
          </form>
        )}

        {/* Domain List */}
        {domainsLoading ? (
          <div className="py-10 text-center">
            <Loader2 className="mx-auto animate-spin text-red-600" />
            <p className="mt-2 text-sm text-gray-500">
              Loading domains...
            </p>
          </div>
        ) : domains.length === 0 ? (
          <div className="rounded-xl bg-gray-50 p-8 text-center">
            <Globe className="mx-auto text-gray-400" size={30} />
            <p className="mt-3 text-sm font-semibold text-gray-700">
              No domains registered
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Add a domain to connect it with this tenant.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">Primary</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {domains.map((domain) => (
                  <tr key={domain.id}>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Globe size={17} className="text-gray-400" />
                        <span className="text-sm font-semibold text-gray-800">
                          {domain.domain}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {domain.is_primary ? (
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          Primary
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500">
                          Secondary
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      {domain.is_verified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                          <CheckCircle2 size={15} />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <AlertCircle size={15} />
                          Not verified
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        {!domain.is_primary && (
                          <button
                            onClick={() => updatePrimaryDomain(domain)}
                            title="Set as primary"
                            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                          >
                            Make Primary
                          </button>
                        )}

                        <button
                          onClick={() => removeDomain(domain)}
                          title="Remove domain"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Tenant Metadata */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <Heading
          icon={CalendarDays}
          title="Tenant Metadata"
          description="Registration and last update information."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Info
            icon={CalendarDays}
            label="Registration Date"
            value={formatDate(tenant.created_at)}
          />

          <Info
            icon={CalendarDays}
            label="Last Updated"
            value={formatDate(tenant.updated_at)}
          />

          <Info
            icon={Globe}
            label="Tenant Slug"
            value={tenant.slug || "—"}
          />

          <Info
            icon={ShieldCheck}
            label="Account Status"
            value={tenant.status || "—"}
          />
        </div>
      </section>
    </div>
  );
}

function Notice({ type, message, onClose }) {
  const isError = type === "error";

  return (
    <div
      className={`mb-4 flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-green-200 bg-green-50 text-green-700"
      }`}
    >
      <div className="flex items-center gap-2">
        {isError ? (
          <AlertCircle size={17} />
        ) : (
          <CheckCircle2 size={17} />
        )}
        {message}
      </div>

      <button onClick={onClose}>
        <X size={17} />
      </button>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function Heading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
        <Icon size={20} />
      </div>

      <div>
        <h2 className="font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, title, value }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-gray-500">{title}</p>
        <Icon size={21} className="text-red-600" />
      </div>

      <p className="mt-3 break-words text-xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
      <Icon size={18} className="shrink-0 text-gray-400" />

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-all text-sm font-semibold text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
}
