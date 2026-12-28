
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tag,
  CheckCircle2,
  SlidersHorizontal,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const OPTIONS_API = "catalog/attribute-options/";
const ATTRIBUTES_API = "catalog/attributes/";

const emptyForm = {
  label: "",
  value: "",
  attribute: "",
  display_order: 0,
  is_active: true,
};
function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.results)) return data.data.results;
  return [];
}

function getErrorMessage(error) {
  if (error?.data && typeof error.data === "object") {
    return Object.entries(error.data)
      .map(([key, value]) => {
        const message = Array.isArray(value) ? value.join(", ") : String(value);
        return `${key}: ${message}`;
      })
      .join(" | ");
  }

  return error?.message || "Something went wrong. Please try again.";
}

export default function AttributeOptionsPage() {
  const [options, setOptions] = useState([]);
  const [attributes, setAttributes] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOption, setEditingOption] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [optionsResponse, attributesResponse] = await Promise.all([
        apiRequest(`${OPTIONS_API}?page_size=100`),
        apiRequest(`${ATTRIBUTES_API}?page_size=100`),
      ]);

      setOptions(getList(optionsResponse));
      const selectableAttributes = getList(attributesResponse).filter(
        (attribute) =>
          ["select", "multiselect"].includes(
            String(attribute.data_type || "").toLowerCase()
          )
      );

      setAttributes(selectableAttributes);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const attributeMap = useMemo(() => {
    return new Map(
      attributes.map((attribute) => [
        attribute.id,
        attribute.name,
      ])
    );
  }, [attributes]);

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return options.filter((option) => {
      const attributeName =
        option.attribute_name ||
        attributeMap.get(
          typeof option.attribute === "object"
            ? option.attribute?.id
            : option.attribute
        ) ||
        "Unknown Attribute";

      const label = option.label || "";
      const value = option.value || "";

      const matchesSearch =
        label.toLowerCase().includes(query) ||
        value.toLowerCase().includes(query) ||
        attributeName.toLowerCase().includes(query);

      const isActive = option.is_active !== false;

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && isActive) ||
        (filter === "Inactive" && !isActive);

      return matchesSearch && matchesFilter;
    });
  }, [options, search, filter, attributeMap]);

  const activeCount = options.filter(
    (option) => option.is_active !== false
  ).length;

  const inactiveCount = options.length - activeCount;

  const openAddModal = () => {
    setEditingOption(null);
    setForm({
      ...emptyForm,
      attribute: attributes[0]?.id || "",
    });
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (option) => {
    setEditingOption(option);

    setForm({
      label: option.label || "",
      value: option.value || "",
      attribute:
        typeof option.attribute === "object"
          ? option.attribute?.id || ""
          : option.attribute || "",
      display_order: option.display_order ?? 0,
      is_active: option.is_active !== false,
    });

    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingOption(null);
    setForm(emptyForm);
    setModalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    if (!form.label.trim() || !form.value.trim() || !form.attribute) {
      setModalError("Please fill in all required fields.");
      return;
    }

    const payload = {
      attribute: form.attribute,
      label: form.label.trim(),
      value: form.value.trim(),
      display_order: Number(form.display_order) || 0,
      is_active: Boolean(form.is_active),
    };

    setSaving(true);

    try {
      if (editingOption) {
        await apiRequest(
          `${OPTIONS_API}${editingOption.id}/`,
          {
            method: "PATCH",
            body: payload,
          }
        );
      } else {
        await apiRequest(OPTIONS_API, {
          method: "POST",
          body: payload,
        });
      }

      closeModal();
      await fetchData();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attribute option?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      await apiRequest(`${OPTIONS_API}${id}/`, {
        method: "DELETE",
      });

      setOptions((prev) => prev.filter((option) => option.id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const summaryCards = [
    {
      title: "Total Options",
      value: options.length,
      icon: Tag,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Active Options",
      value: activeCount,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Inactive Options",
      value: inactiveCount,
      icon: SlidersHorizontal,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / CATALOG / ATTRIBUTE OPTIONS
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Attribute Options
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage selectable values for your product attributes.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchData}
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
            disabled={attributes.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Add Option
          </button>
        </div>
      </div>

      {/* API Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Unable to load or update data</p>
            <p className="mt-1 break-words">{error}</p>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-gray-900">
                {loading ? "—" : card.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Attribute Options
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {loading ? "Loading options..." : `${filteredOptions.length} options found`}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search options..."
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
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Option Name</th>
                <th className="px-6 py-4 font-semibold">Value</th>
                <th className="px-6 py-4 font-semibold">Attribute</th>
                <th className="px-6 py-4 font-semibold">Display Order</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-14 text-center text-sm text-gray-500">
                    Loading attribute options...
                  </td>
                </tr>
              ) : filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const attributeId =
                    typeof option.attribute === "object"
                      ? option.attribute?.id
                      : option.attribute;

                  const attributeName =
                    option.attribute_name ||
                    attributeMap.get(attributeId) ||
                    "Unknown Attribute";

                  const isActive = option.is_active !== false;
                  const value = option.value || "";

                  return (
                    <tr
                      key={option.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-900">
                          {option.label || "—"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {value.startsWith("#") ? (
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="h-5 w-5 rounded-full border border-gray-200"
                              style={{ backgroundColor: value }}
                            />
                            {value}
                          </span>
                        ) : (
                          value || "—"
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                          {attributeName}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {option.display_order ?? 0}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                            }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(option)}
                            aria-label="Edit option"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(option.id)}
                            disabled={deletingId === option.id}
                            aria-label="Delete option"
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingId === option.id ? (
                              <RefreshCw size={17} className="animate-spin" />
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
                  <td colSpan="6" className="px-6 py-14 text-center">
                    <Tag size={30} className="mx-auto mb-3 text-gray-300" />

                    <p className="font-semibold text-gray-700">
                      No attribute options found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or add a new option.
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
                  {editingOption ? "Edit Attribute Option" : "Add Attribute Option"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the option information below.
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
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Option Name
                </label>

                <input
                  required
                  value={form.label}
                  onChange={(e) =>
                    setForm({ ...form, label: e.target.value })
                  }
                  placeholder="e.g. Extra Large"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Option Value
                </label>

                <input
                  required
                  value={form.value}
                  onChange={(e) =>
                    setForm({ ...form, value: e.target.value })
                  }
                  placeholder="e.g. XL or #000000"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attribute
                </label>

                <select
                  required
                  value={form.attribute}
                  onChange={(e) =>
                    setForm({ ...form, attribute: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option value="">Select Attribute</option>

                  {attributes.map((attribute) => (
                    <option key={attribute.id} value={attribute.id}>
                      {attribute.name}
                    </option>
                  ))}
                </select>

                {attributes.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No attributes available. Create an attribute first.
                  </p>
                )}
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
                    setForm({ ...form, display_order: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Status
                </label>

                <select
                  value={form.is_active ? "true" : "false"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_active: e.target.value === "true",
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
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
                  disabled={saving || attributes.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <RefreshCw size={16} className="animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingOption
                      ? "Save Changes"
                      : "Add Option"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
