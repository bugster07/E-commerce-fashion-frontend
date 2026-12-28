
"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  SlidersHorizontal,
  CheckCircle2,
  ListFilter,
  Layers3,
} from "lucide-react";

const initialAttributes = [
  {
    id: 1,
    name: "Size",
    slug: "size",
    type: "Select",
    required: true,
    filterable: true,
    variant: true,
    status: "Active",
  },
  {
    id: 2,
    name: "Color",
    slug: "color",
    type: "Color",
    required: true,
    filterable: true,
    variant: true,
    status: "Active",
  },
  {
    id: 3,
    name: "Material",
    slug: "material",
    type: "Select",
    required: false,
    filterable: true,
    variant: false,
    status: "Active",
  },
  {
    id: 4,
    name: "Fit",
    slug: "fit",
    type: "Select",
    required: false,
    filterable: true,
    variant: true,
    status: "Active",
  },
  {
    id: 5,
    name: "Fabric Weight",
    slug: "fabric-weight",
    type: "Number",
    required: false,
    filterable: false,
    variant: false,
    status: "Inactive",
  },
  {
    id: 6,
    name: "Pattern",
    slug: "pattern",
    type: "Select",
    required: false,
    filterable: true,
    variant: false,
    status: "Active",
  },
];

const emptyForm = {
  name: "",
  slug: "",
  type: "Select",
  required: false,
  filterable: false,
  variant: false,
  status: "Active",
};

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
  const [attributes, setAttributes] = useState(initialAttributes);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredAttributes = useMemo(() => {
    return attributes.filter((attribute) => {
      const query = search.toLowerCase();

      const matchesSearch =
        attribute.name.toLowerCase().includes(query) ||
        attribute.slug.toLowerCase().includes(query) ||
        attribute.type.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || attribute.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [attributes, search, filter]);

  const activeCount = attributes.filter(
    (item) => item.status === "Active"
  ).length;

  const openAddModal = () => {
    setEditingAttribute(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (attribute) => {
    setEditingAttribute(attribute);
    setForm({
      name: attribute.name,
      slug: attribute.slug,
      type: attribute.type,
      required: attribute.required,
      filterable: attribute.filterable,
      variant: attribute.variant,
      status: attribute.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const slug =
      form.slug.trim() ||
      name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    if (!name) return;

    const duplicate = attributes.some(
      (item) =>
        item.slug.toLowerCase() === slug.toLowerCase() &&
        item.id !== editingAttribute?.id
    );

    if (duplicate) {
      alert("This attribute slug already exists.");
      return;
    }

    if (editingAttribute) {
      setAttributes((prev) =>
        prev.map((item) =>
          item.id === editingAttribute.id
            ? { ...item, ...form, name, slug }
            : item
        )
      );
    } else {
      setAttributes((prev) => [
        ...prev,
        { id: Date.now(), ...form, name, slug },
      ]);
    }

    setModalOpen(false);
    setForm(emptyForm);
    setEditingAttribute(null);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this attribute?")) return;

    setAttributes((prev) => prev.filter((item) => item.id !== id));
  };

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

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus size={18} />
          Add Attribute
        </button>
      </div>

      {/* Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Preview mode:</strong> Attribute changes are currently stored
        in local page state and are not saved to the backend.
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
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
            title: "Filterable Attributes",
            value: attributes.filter((item) => item.filterable).length,
            icon: ListFilter,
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
                {item.value}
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
              {filteredAttributes.length} attributes found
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
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Attribute</th>
                <th className="px-5 py-4 font-semibold">Slug</th>
                <th className="px-5 py-4 font-semibold">Type</th>
                <th className="px-5 py-4 font-semibold">Required</th>
                <th className="px-5 py-4 font-semibold">Filterable</th>
                <th className="px-5 py-4 font-semibold">Variant</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredAttributes.map((attribute) => (
                <tr key={attribute.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    {attribute.name}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">
                    {attribute.slug}
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                      {attribute.type}
                    </span>
                  </td>
                  {[attribute.required, attribute.filterable, attribute.variant].map(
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
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        attribute.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {attribute.status}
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
                        aria-label="Delete attribute"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredAttributes.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center">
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

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalOpen(false)}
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
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attribute Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                      slug: e.target.value
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, ""),
                    })
                  }
                  placeholder="e.g. Material"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attribute Slug
                </label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm({ ...form, slug: e.target.value })
                  }
                  placeholder="e.g. material"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attribute Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option value="Select">Select</option>
                  <option value="Text">Text</option>
                  <option value="Number">Number</option>
                  <option value="Boolean">Boolean</option>
                  <option value="Color">Color</option>
                  <option value="Date">Date</option>
                </select>
              </div>

              <div className="space-y-3">
                <Toggle
                  label="Required Attribute"
                  checked={form.required}
                  onChange={(value) =>
                    setForm({ ...form, required: value })
                  }
                />
                <Toggle
                  label="Allow Product Filtering"
                  checked={form.filterable}
                  onChange={(value) =>
                    setForm({ ...form, filterable: value })
                  }
                />
                <Toggle
                  label="Used for Product Variants"
                  checked={form.variant}
                  onChange={(value) =>
                    setForm({ ...form, variant: value })
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  {editingAttribute ? "Save Changes" : "Create Attribute"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
