
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  SlidersHorizontal,
  CheckCircle2,
  Layers3,
  ListFilter,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const API_URL = "catalog/attributes/";

const DATA_TYPES = [
  { value: "text", label: "Text" },
  { value: "integer", label: "Integer" },
  { value: "decimal", label: "Decimal" },
  { value: "boolean", label: "Boolean" },
  { value: "select", label: "Select (Single)" },
  { value: "multiselect", label: "Multi-Select" },
  { value: "date", label: "Date" },
];

const emptyForm = {
  name: "",
  code: "",
  data_type: "text",
  description: "",
  unit: "",
  is_active: true,
};

function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function getErrorMessage(error) {
  if (error?.data && typeof error.data === "object") {
    return Object.entries(error.data)
      .map(([key, value]) => {
        const message = Array.isArray(value)
          ? value.join(", ")
          : String(value);

        return `${key}: ${message}`;
      })
      .join(" | ");
  }

  return error?.message || "Something went wrong. Please try again.";
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-100 p-3">
      <span className="text-sm font-medium text-gray-700">{label}</span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-red-600"
      />
    </label>
  );
}

export default function AttributesPage() {
  const [attributes, setAttributes] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchAttributes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest(`${API_URL}?page_size=100`);
      setAttributes(getList(response));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAttributes();
  }, [fetchAttributes]);

  const filteredAttributes = useMemo(() => {
    const query = search.trim().toLowerCase();

    return attributes.filter((attribute) => {
      const name = attribute.name || "";
      const code = attribute.code || "";
      const type = attribute.data_type || "";
      const description = attribute.description || "";

      const matchesSearch =
        name.toLowerCase().includes(query) ||
        code.toLowerCase().includes(query) ||
        type.toLowerCase().includes(query) ||
        description.toLowerCase().includes(query);

      const isActive = attribute.is_active !== false;

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && isActive) ||
        (filter === "Inactive" && !isActive);

      return matchesSearch && matchesFilter;
    });
  }, [attributes, search, filter]);

  const activeCount = attributes.filter(
    (item) => item.is_active !== false
  ).length;

  const attributesWithOptions = attributes.filter(
    (item) => Array.isArray(item.options) && item.options.length > 0
  ).length;

  const openAddModal = () => {
    setEditingAttribute(null);
    setForm(emptyForm);
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (attribute) => {
    setEditingAttribute(attribute);

    setForm({
      name: attribute.name || "",
      code: attribute.code || "",
      data_type: attribute.data_type || "text",
      description: attribute.description || "",
      unit: attribute.unit || "",
      is_active: attribute.is_active !== false,
    });

    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingAttribute(null);
    setForm(emptyForm);
    setModalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    const name = form.name.trim();

    if (!name) {
      setModalError("Attribute name is required.");
      return;
    }

    const payload = {
      name,
      code: form.code.trim(),
      data_type: form.data_type,
      description: form.description.trim(),
      unit: form.unit.trim(),
      is_active: Boolean(form.is_active),
    };

    // The API supports code auto-generation when omitted.
    if (!payload.code) {
      delete payload.code;
    }

    setSaving(true);

    try {
      if (editingAttribute) {
        await apiRequest(`${API_URL}${editingAttribute.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest(API_URL, {
          method: "POST",
          body: payload,
        });
      }

      closeModal();
      await fetchAttributes();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attribute?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      await apiRequest(`${API_URL}${id}/`, {
        method: "DELETE",
      });

      setAttributes((prev) =>
        prev.filter((item) => item.id !== id)
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const summaryCards = [
    {
      title: "Total Attributes",
      value: attributes.length,
      icon: Layers3,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Active Attributes",
      value: activeCount,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Attributes With Options",
      value: attributesWithOptions,
      icon: ListFilter,
      color: "bg-blue-50 text-blue-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / CATALOG / ATTRIBUTES
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Product Attributes
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create and manage reusable attributes for your products.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchAttributes}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <Plus size={18} />
            Add Attribute
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Unable to load or update attributes</p>
            <p className="mt-1 break-words">{error}</p>
          </div>

          <button
            type="button"
            onClick={fetchAttributes}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-gray-900">
                {loading ? "—" : item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Attributes
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {loading
                ? "Loading attributes..."
                : `${filteredAttributes.length} attributes found`}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search attributes..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-60"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-red-400"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Attribute</th>
                <th className="px-5 py-4 font-semibold">Code</th>
                <th className="px-5 py-4 font-semibold">Data Type</th>
                <th className="px-5 py-4 font-semibold">Unit</th>
                <th className="px-5 py-4 font-semibold">Options</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-14 text-center text-sm text-gray-500"
                  >
                    Loading attributes...
                  </td>
                </tr>
              ) : filteredAttributes.length > 0 ? (
                filteredAttributes.map((attribute) => {
                  const isActive = attribute.is_active !== false;
                  const options = Array.isArray(attribute.options)
                    ? attribute.options
                    : [];

                  return (
                    <tr
                      key={attribute.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {attribute.name}
                          </p>

                          {attribute.description && (
                            <p className="mt-1 max-w-[220px] truncate text-xs text-gray-400">
                              {attribute.description}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {attribute.code || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                          {DATA_TYPES.find(
                            (item) => item.value === attribute.data_type
                          )?.label || attribute.data_type || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {attribute.unit || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {options.length}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(attribute)}
                            aria-label="Edit attribute"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(attribute.id)}
                            disabled={deletingId === attribute.id}
                            aria-label="Delete attribute"
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingId === attribute.id ? (
                              <RefreshCw
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <SlidersHorizontal
                      size={30}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-semibold text-gray-700">
                      No attributes found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or create a new attribute.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingAttribute ? "Edit Attribute" : "Add Attribute"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Configure your product attribute.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span className="break-words">{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attribute Name
                </label>

                <input
                  required
                  maxLength={255}
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Screen Size"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attribute Code
                </label>

                <input
                  maxLength={100}
                  value={form.code}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      code: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9_-]/g, ""),
                    })
                  }
                  placeholder="e.g. screen_size"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Optional. Leave blank to let the backend generate the code.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attribute Data Type
                </label>

                <select
                  value={form.data_type}
                  onChange={(e) =>
                    setForm({ ...form, data_type: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  {DATA_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe what this attribute represents..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Unit of Measurement
                </label>

                <input
                  maxLength={50}
                  value={form.unit}
                  onChange={(e) =>
                    setForm({ ...form, unit: e.target.value })
                  }
                  placeholder="e.g. GB, kg, cm, mAh"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <Toggle
                label="Active Attribute"
                checked={form.is_active}
                onChange={(value) =>
                  setForm({ ...form, is_active: value })
                }
              />

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                Required, filterable, searchable and variant settings are
                configured separately for each category under Category
                Attributes.
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingAttribute
                    ? "Save Changes"
                    : "Create Attribute"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
