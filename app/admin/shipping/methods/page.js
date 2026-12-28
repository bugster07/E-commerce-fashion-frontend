
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  X,
  Truck,
  Clock,
  Package,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  ArrowUpDown,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const API = "/shipping/methods/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:bg-gray-50";

const emptyForm = {
  name: "",
  code: "",
  description: "",
  carrier_name: "",
  estimated_min_days: 2,
  estimated_max_days: 5,
  supports_cod: false,
  is_taxable: false,
  is_tax_inclusive: null,
  tax_rate: "",
  display_order: 0,
};

function getErrorMessage(error) {
  const data = error?.data;

  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat().find(Boolean);

    if (firstError) {
      return typeof firstError === "string"
        ? firstError
        : "Please check the submitted information.";
    }
  }

  return error?.message || "Something went wrong.";
}

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function formatDelivery(method) {
  const min = method.estimated_min_days;
  const max = method.estimated_max_days;

  if (min == null && max == null) return "Not specified";
  if (min === max) return `${min} day${min === 1 ? "" : "s"}`;

  return `${min ?? "—"}–${max ?? "—"} days`;
}

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {active ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
      {active ? "Active" : "Inactive"}
    </span>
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

function Toggle({ label, checked, onChange, disabled = false }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 p-4">
      <span className="text-sm font-medium text-gray-700">{label}</span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="h-4 w-4 accent-red-600"
      />
    </label>
  );
}

export default function ShippingMethodsPage() {
  const [methods, setMethods] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [pageInfo, setPageInfo] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  const loadMethods = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page_size: "100",
        ordering: "display_order",
      });

      if (search.trim()) params.set("search", search.trim());

      if (filter === "Active") params.set("is_active", "true");
      if (filter === "Inactive") params.set("is_active", "false");

      const response = await apiRequest(`${API}?${params.toString()}`);

      setMethods(normalizeList(response));

      setPageInfo({
        count: response?.count ?? normalizeList(response).length,
        next: response?.next ?? null,
        previous: response?.previous ?? null,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMethods();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadMethods]);

  const activeCount = useMemo(
    () => methods.filter((method) => method.is_active).length,
    [methods]
  );

  const inactiveCount = methods.length - activeCount;

  const openModal = (item = null) => {
    setEditing(item);
    setFormError("");
    setError("");
    setSuccess("");

    if (item) {
      setForm({
        name: item.name || "",
        code: item.code || "",
        description: item.description || "",
        carrier_name: item.carrier_name || "",
        estimated_min_days: item.estimated_min_days ?? 2,
        estimated_max_days: item.estimated_max_days ?? 5,
        supports_cod: Boolean(item.supports_cod),
        is_taxable: Boolean(item.is_taxable),
        is_tax_inclusive: item.is_tax_inclusive ?? null,
        tax_rate: item.tax_rate || "",
        display_order: item.display_order ?? 0,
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
    setFormError("");
  };

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveMethod = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    if (!form.name.trim()) {
      setFormError("Method name is required.");
      return;
    }

    if (
      Number(form.estimated_min_days) >
      Number(form.estimated_max_days)
    ) {
      setFormError("Minimum delivery days cannot exceed maximum days.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
      description: form.description.trim(),
      carrier_name: form.carrier_name.trim(),
      estimated_min_days: Number(form.estimated_min_days),
      estimated_max_days: Number(form.estimated_max_days),
      supports_cod: form.supports_cod,
      is_taxable: form.is_taxable,
      display_order: Number(form.display_order),
      tax_rate: form.tax_rate || null,
      is_tax_inclusive: form.is_tax_inclusive,
    };

    try {
      setSaving(true);

      if (editing) {
        await apiRequest(`${API}${editing.id}/`, {
          method: "PATCH",
          body: payload,
        });

        setSuccess("Shipping method updated successfully.");
      } else {
        await apiRequest(API, {
          method: "POST",
          body: payload,
        });

        setSuccess("Shipping method created successfully.");
      }

      setModal(false);
      setEditing(null);
      setForm(emptyForm);

      await loadMethods();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (method) => {
    const nextStatus = !method.is_active;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} "${method.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionId(method.id);
      setError("");
      setSuccess("");

      const action = nextStatus ? "activate" : "deactivate";

      await apiRequest(`${API}${method.id}/${action}/`, {
        method: "POST",
      });

      setSuccess(
        `${method.name} ${nextStatus ? "activated" : "deactivated"} successfully.`
      );

      await loadMethods();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  };

  const updateSearch = (value) => {
    setSearch(value);
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Shipping Methods
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Configure delivery methods available on the platform.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadMethods}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={17} />
            Add Method
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          title="Total Methods"
          value={loading ? "—" : pageInfo.count}
          icon={Truck}
        />

        <Stat
          title="Active Methods"
          value={loading ? "—" : activeCount}
          icon={Package}
        />

        <Stat
          title="Inactive Methods"
          value={loading ? "—" : inactiveCount}
          icon={Clock}
        />
      </div>

      {/* Methods Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div>
            <h2 className="font-bold text-gray-900">
              All Shipping Methods
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {pageInfo.count} methods found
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
                onChange={(e) => updateSearch(e.target.value)}
                placeholder="Search methods..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Method</th>
                <th className="px-5 py-4">Code</th>
                <th className="px-5 py-4">Carrier</th>
                <th className="px-5 py-4">Delivery Time</th>
                <th className="px-5 py-4">COD</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center">
                    <RefreshCw
                      size={20}
                      className="mx-auto animate-spin text-red-600"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading shipping methods...
                    </p>
                  </td>
                </tr>
              ) : methods.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-sm text-gray-500"
                  >
                    No shipping methods found.
                  </td>
                </tr>
              ) : (
                methods.map((method) => (
                  <tr key={method.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {method.name}
                      </p>

                      <p className="mt-1 max-w-xs text-xs text-gray-500">
                        {method.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <code className="rounded bg-gray-100 px-2 py-1 text-xs">
                        {method.code || "—"}
                      </code>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {method.carrier_name || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDelivery(method)}
                    </td>

                    <td className="px-5 py-4">
                      {method.supports_cod ? (
                        <span className="text-xs font-semibold text-green-700">
                          Supported
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500">
                          Not supported
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge active={method.is_active} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openModal(method)}
                          title="Edit method"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(method)}
                          disabled={actionId === method.id}
                          title={
                            method.is_active
                              ? "Deactivate method"
                              : "Activate method"
                          }
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          {actionId === method.id ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : method.is_active ? (
                            <XCircle size={16} />
                          ) : (
                            <CheckCircle2 size={16} />
                          )}
                        </button>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={saveMethod}
            className="my-5 max-h-[90vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editing ? "Edit Method" : "Add Shipping Method"}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Configure the delivery method details.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Method Name *
                </label>

                <input
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={inputClass}
                  placeholder="Standard Delivery"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Method Code
                </label>

                <input
                  maxLength={64}
                  value={form.code}
                  onChange={(e) => updateField("code", e.target.value)}
                  className={inputClass}
                  placeholder="standard"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Leave blank to let backend generate it.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Carrier Name
                </label>

                <input
                  maxLength={100}
                  value={form.carrier_name}
                  onChange={(e) =>
                    updateField("carrier_name", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Delivery partner"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Display Order
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.display_order}
                  onChange={(e) =>
                    updateField("display_order", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Description
              </label>

              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                className={inputClass}
                placeholder="Describe this delivery method..."
              />
            </div>

            <div>
              <div className="mb-2 flex items-center gap-2">
                <Clock size={16} className="text-red-600" />
                <label className="text-sm font-semibold text-gray-700">
                  Estimated Delivery Time
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs text-gray-500">
                    Minimum Days
                  </label>

                  <input
                    type="number"
                    min="0"
                    required
                    value={form.estimated_min_days}
                    onChange={(e) =>
                      updateField("estimated_min_days", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-gray-500">
                    Maximum Days
                  </label>

                  <input
                    type="number"
                    min="0"
                    required
                    value={form.estimated_max_days}
                    onChange={(e) =>
                      updateField("estimated_max_days", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-gray-800">
                <ShieldCheck size={17} className="text-red-600" />
                Delivery & Tax Settings
              </h4>

              <Toggle
                label="Supports Cash on Delivery (COD)"
                checked={form.supports_cod}
                onChange={(value) => updateField("supports_cod", value)}
              />

              <Toggle
                label="Shipping Method is Taxable"
                checked={form.is_taxable}
                onChange={(value) => updateField("is_taxable", value)}
              />

              {form.is_taxable && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Tax Rate ID (UUID)
                    </label>

                    <input
                      value={form.tax_rate}
                      onChange={(e) =>
                        updateField("tax_rate", e.target.value)
                      }
                      className={inputClass}
                      placeholder="Enter tax rate UUID or leave blank"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Tax Inclusion
                    </label>

                    <select
                      value={
                        form.is_tax_inclusive === null
                          ? ""
                          : String(form.is_tax_inclusive)
                      }
                      onChange={(e) =>
                        updateField(
                          "is_tax_inclusive",
                          e.target.value === ""
                            ? null
                            : e.target.value === "true"
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">Not specified</option>
                      <option value="true">Tax inclusive</option>
                      <option value="false">Tax exclusive</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving && (
                  <RefreshCw size={16} className="animate-spin" />
                )}

                {saving
                  ? "Saving..."
                  : editing
                    ? "Update Method"
                    : "Create Method"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
