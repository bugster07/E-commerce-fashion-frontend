
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Link2,
  Layers3,
  CheckCircle2,
  SlidersHorizontal,
  RefreshCw,
  AlertCircle,
  FolderTree,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const MAPPING_API = "catalog/category-attributes/";
const CATEGORY_API = "catalog/categories/";
const ATTRIBUTE_API = "catalog/attributes/";

const emptyForm = {
  category: "",
  attribute: "",
  is_required: false,
  is_filterable: false,
  is_searchable: false,
  is_variant_attribute: false,
  display_order: 0,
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

export default function CategoryAttributesPage() {
  const [mappings, setMappings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [mappingResponse, categoryResponse, attributeResponse] =
        await Promise.all([
          apiRequest(`${MAPPING_API}?page_size=100`),
          apiRequest(`${CATEGORY_API}?page_size=100`),
          apiRequest(`${ATTRIBUTE_API}?page_size=100`),
        ]);

      setMappings(getList(mappingResponse));
      setCategories(getList(categoryResponse));
      setAttributes(getList(attributeResponse));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredMappings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return mappings.filter((mapping) => {
      const categoryName = mapping.category_name || "";
      const attributeName = mapping.attribute_name || "";
      const attributeCode = mapping.attribute_code || "";

      const matchesSearch =
        categoryName.toLowerCase().includes(query) ||
        attributeName.toLowerCase().includes(query) ||
        attributeCode.toLowerCase().includes(query);

      const matchesStatus =
        filter === "All" ||
        (filter === "Active" && mapping.is_active !== false) ||
        (filter === "Inactive" && mapping.is_active === false);

      return matchesSearch && matchesStatus;
    });
  }, [mappings, search, filter]);

  const activeCount = mappings.filter(
    (item) => item.is_active !== false
  ).length;

  const filterableCount = mappings.filter(
    (item) => item.is_filterable
  ).length;

  const openAddModal = () => {
    setEditingMapping(null);

    setForm({
      ...emptyForm,
      category: categories[0]?.id || "",
      attribute: attributes[0]?.id || "",
    });

    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (mapping) => {
    setEditingMapping(mapping);

    setForm({
      category:
        typeof mapping.category === "object"
          ? mapping.category?.id || ""
          : mapping.category || "",
      attribute:
        typeof mapping.attribute === "object"
          ? mapping.attribute?.id || ""
          : mapping.attribute || "",
      is_required: Boolean(mapping.is_required),
      is_filterable: Boolean(mapping.is_filterable),
      is_searchable: Boolean(mapping.is_searchable),
      is_variant_attribute: Boolean(mapping.is_variant_attribute),
      display_order: mapping.display_order ?? 0,
    });

    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingMapping(null);
    setForm(emptyForm);
    setModalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    if (!form.category || !form.attribute) {
      setModalError("Please select both category and attribute.");
      return;
    }

    const duplicate = mappings.some((mapping) => {
      const categoryId =
        typeof mapping.category === "object"
          ? mapping.category?.id
          : mapping.category;

      const attributeId =
        typeof mapping.attribute === "object"
          ? mapping.attribute?.id
          : mapping.attribute;

      return (
        categoryId === form.category &&
        attributeId === form.attribute &&
        mapping.id !== editingMapping?.id
      );
    });

    if (duplicate) {
      setModalError(
        "This attribute is already assigned to the selected category."
      );
      return;
    }

    const payload = {
      category: form.category,
      attribute: form.attribute,
      is_required: Boolean(form.is_required),
      is_filterable: Boolean(form.is_filterable),
      is_searchable: Boolean(form.is_searchable),
      is_variant_attribute: Boolean(form.is_variant_attribute),
      display_order: Number(form.display_order) || 0,
    };

    setSaving(true);

    try {
      if (editingMapping) {
        await apiRequest(`${MAPPING_API}${editingMapping.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest(MAPPING_API, {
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
      "Are you sure you want to remove this category-attribute mapping?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      await apiRequest(`${MAPPING_API}${id}/`, {
        method: "DELETE",
      });

      setMappings((prev) =>
        prev.filter((mapping) => mapping.id !== id)
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / CATALOG / CATEGORY ATTRIBUTES
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Category Attributes
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Assign and configure product attributes for each category.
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
            disabled={!categories.length || !attributes.length}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Add Mapping
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Unable to load or update mappings</p>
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
        {[
          {
            title: "Total Assignments",
            value: mappings.length,
            icon: Link2,
            color: "bg-red-50 text-red-600",
          },
          {
            title: "Active Assignments",
            value: activeCount,
            icon: CheckCircle2,
            color: "bg-green-50 text-green-600",
          },
          {
            title: "Filterable Attributes",
            value: filterableCount,
            icon: Layers3,
            color: "bg-blue-50 text-blue-600",
          },
        ].map((item) => {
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

      {/* Mapping Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Category Attribute Assignments
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {loading
                ? "Loading mappings..."
                : `${filteredMappings.length} assignments found`}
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
                placeholder="Search category or attribute..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-64"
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
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Attribute</th>
                <th className="px-5 py-4 font-semibold">Data Type</th>
                <th className="px-5 py-4 font-semibold">Required</th>
                <th className="px-5 py-4 font-semibold">Filterable</th>
                <th className="px-5 py-4 font-semibold">Variant</th>
                <th className="px-5 py-4 font-semibold">Order</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center text-sm text-gray-500">
                    Loading category attribute assignments...
                  </td>
                </tr>
              ) : filteredMappings.length > 0 ? (
                filteredMappings.map((mapping) => (
                  <tr
                    key={mapping.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <FolderTree size={17} className="text-red-500" />
                        <span className="text-sm font-semibold text-gray-900">
                          {mapping.category_name || "—"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {mapping.attribute_name || "—"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {mapping.attribute_code || ""}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                        {mapping.data_type || "—"}
                      </span>
                    </td>

                    {[mapping.is_required, mapping.is_filterable, mapping.is_variant_attribute].map(
                      (value, index) => (
                        <td key={index} className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              value
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {value ? "Yes" : "No"}
                          </span>
                        </td>
                      )
                    )}

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {mapping.display_order ?? 0}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(mapping)}
                          aria-label="Edit mapping"
                          className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(mapping.id)}
                          disabled={deletingId === mapping.id}
                          aria-label="Delete mapping"
                          className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          {deletingId === mapping.id ? (
                            <RefreshCw size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center">
                    <SlidersHorizontal
                      size={30}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-semibold text-gray-700">
                      No mappings found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or create a new mapping.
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
                  {editingMapping ? "Edit Mapping" : "Create Mapping"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Configure an attribute for a category.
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
                  Select Category
                </label>

                <select
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option value="">Choose Category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Select Attribute
                </label>

                <select
                  required
                  value={form.attribute}
                  onChange={(e) =>
                    setForm({ ...form, attribute: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option value="">Choose Attribute</option>

                  {attributes.map((attribute) => (
                    <option key={attribute.id} value={attribute.id}>
                      {attribute.name} ({attribute.data_type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-gray-700">
                  Attribute Configuration
                </label>

                <div className="space-y-2">
                  <Toggle
                    label="Required Attribute"
                    checked={form.is_required}
                    onChange={(value) =>
                      setForm({ ...form, is_required: value })
                    }
                  />

                  <Toggle
                    label="Allow Product Filtering"
                    checked={form.is_filterable}
                    onChange={(value) =>
                      setForm({ ...form, is_filterable: value })
                    }
                  />

                  <Toggle
                    label="Include in Search"
                    checked={form.is_searchable}
                    onChange={(value) =>
                      setForm({ ...form, is_searchable: value })
                    }
                  />

                  <Toggle
                    label="Used for Product Variants"
                    checked={form.is_variant_attribute}
                    onChange={(value) =>
                      setForm({ ...form, is_variant_attribute: value })
                    }
                  />
                </div>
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
                  disabled={saving || !categories.length || !attributes.length}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingMapping
                    ? "Save Changes"
                    : "Create Mapping"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
