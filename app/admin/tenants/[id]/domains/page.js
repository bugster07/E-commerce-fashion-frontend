"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Globe,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Star,
  ShieldCheck,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

const initialForm = {
  domain: "",
  is_primary: false,
};

export default function TenantDomainsPage() {
  const params = useParams();
  const tenantId = params?.id;

  const [domains, setDomains] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const basePath = `/tenants/${tenantId}/domains/`;

  const getErrorMessage = (err) =>
    err?.response?.data?.detail ||
    err?.message ||
    "Something went wrong. Please try again.";

  const fetchDomains = useCallback(async () => {
    if (!tenantId) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(basePath);

      setDomains(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [tenantId, basePath]);

  useEffect(() => {
    fetchDomains();
  }, [fetchDomains]);

  const filtered = useMemo(() => {
    return domains.filter((domain) => {
      const matchesSearch = domain.domain
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Verified" && domain.is_verified) ||
        (filter === "Pending" && !domain.is_verified);

      return matchesSearch && matchesFilter;
    });
  }, [domains, search, filter]);

  const openModal = (item = null) => {
    setError("");
    setSuccess("");
    setEditing(item);

    setForm(
      item
        ? {
            domain: item.domain || "",
            is_primary: Boolean(item.is_primary),
          }
        : initialForm
    );

    setModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModal(false);
    setEditing(null);
    setForm(initialForm);
  };

  const saveDomain = async (e) => {
    e.preventDefault();

    const cleanDomain = form.domain.trim().toLowerCase();

    if (
      !/^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(cleanDomain)
    ) {
      setError("Please enter a valid domain, e.g. shop.example.com");
      return;
    }

    const duplicate = domains.some(
      (domain) =>
        domain.domain?.toLowerCase() === cleanDomain &&
        domain.id !== editing?.id
    );

    if (duplicate) {
      setError("This domain already exists.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        domain: cleanDomain,
        is_primary: Boolean(form.is_primary),
      };

      if (editing) {
        await apiRequest(`${basePath}${editing.id}/`, {
          method: "PATCH",
          body: payload,
        });

        setSuccess("Domain updated successfully.");
      } else {
        await apiRequest(basePath, {
          method: "POST",
          body: payload,
        });

        setSuccess("Domain added successfully.");
      }

      setModal(false);
      setEditing(null);
      setForm(initialForm);

      await fetchDomains();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const setPrimary = async (domain) => {
    try {
      setActionId(domain.id);
      setError("");
      setSuccess("");

      await apiRequest(`${basePath}${domain.id}/`, {
        method: "PATCH",
        body: { is_primary: true },
      });

      setSuccess("Primary domain updated successfully.");
      await fetchDomains();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  };

  const removeDomain = async (domain) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${domain.domain}?`
    );

    if (!confirmed) return;

    try {
      setActionId(domain.id);
      setError("");
      setSuccess("");

      await apiRequest(`${basePath}${domain.id}/`, {
        method: "DELETE",
      });

      setSuccess("Domain deleted successfully.");
      await fetchDomains();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  };

  const verifiedCount = domains.filter((d) => d.is_verified).length;
  const pendingCount = domains.length - verifiedCount;

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <Link
          href={`/admin/tenants/${tenantId}`}
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Tenant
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
            <Plus size={17} />
            Add Domain
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* API limitation notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <strong>Note:</strong> Domain verification is displayed using the
        backend&apos;s verification status. DNS verification and SSL
        configuration are not performed from this page.
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          title="Total Domains"
          value={loading ? "—" : domains.length}
          icon={Globe}
        />

        <Stat
          title="Verified Domains"
          value={loading ? "—" : verifiedCount}
          icon={CheckCircle2}
        />

        <Stat
          title="Pending Verification"
          value={loading ? "—" : pendingCount}
          icon={Clock}
        />
      </div>

      {/* Domains Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              Connected Domains
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {loading ? "Loading domains..." : `${filtered.length} domains found`}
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

            <button
              onClick={fetchDomains}
              disabled={loading}
              title="Refresh domains"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-3 py-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Domain</th>
                <th className="px-5 py-4">Verification</th>
                <th className="px-5 py-4">Primary</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="p-12 text-center">
                    <Loader2 className="mx-auto animate-spin text-red-600" />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading domains...
                    </p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="p-10 text-center text-sm text-gray-500"
                  >
                    No domains found.
                  </td>
                </tr>
              ) : (
                filtered.map((domain) => (
                  <tr key={domain.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Globe size={17} className="text-gray-400" />

                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {domain.domain}
                          </p>

                          {domain.is_primary && (
                            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                              <Star size={12} fill="currentColor" />
                              Primary Domain
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                          domain.is_verified
                            ? "bg-green-50 text-green-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {domain.is_verified ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Clock size={13} />
                        )}

                        {domain.is_verified ? "Verified" : "Pending"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {domain.is_primary ? (
                        <span className="text-xs font-semibold text-amber-600">
                          Primary
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">
                          Secondary
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {!domain.is_primary && (
                          <button
                            onClick={() => setPrimary(domain)}
                            disabled={actionId === domain.id}
                            title="Set as primary"
                            className="rounded-lg border border-gray-200 p-2 text-amber-600 hover:bg-amber-50 disabled:opacity-50"
                          >
                            <Star size={16} />
                          </button>
                        )}

                        <button
                          onClick={() => openModal(domain)}
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                          title="Edit domain"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => removeDomain(domain)}
                          disabled={actionId === domain.id}
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          title="Delete domain"
                        >
                          {actionId === domain.id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>

                        <a
                          href={`https://${domain.domain}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open domain"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"
                        >
                          <ExternalLink size={16} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Modal */}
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

              <button type="button" onClick={closeModal}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Domain Name
              </label>

              <input
                required
                placeholder="shop.example.com"
                value={form.domain}
                onChange={(e) =>
                  setForm({ ...form, domain: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <label className="flex items-center gap-3 rounded-xl bg-gray-50 p-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.is_primary}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_primary: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-red-600"
              />

              Set as primary domain
            </label>

            <p className="text-xs text-gray-500">
              Verification status is controlled by the backend and cannot be
              changed manually here.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
              >
                Cancel
              </button>

              <button
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {saving ? "Saving..." : "Save Domain"}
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