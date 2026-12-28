
"use client";

import { useMemo, useState } from "react";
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
  ChevronDown,
  FolderTree,
} from "lucide-react";

const availableCategories = [
  "T-Shirts",
  "Jeans",
  "Hoodies",
  "Dresses",
  "Shoes",
  "Accessories",
];

const availableAttributes = [
  "Size",
  "Color",
  "Material",
  "Fit",
  "Pattern",
  "Fabric Weight",
  "Brand",
];

const initialMappings = [
  {
    id: 1,
    category: "T-Shirts",
    attributes: ["Size", "Color", "Material", "Fit"],
    status: "Active",
  },
  {
    id: 2,
    category: "Jeans",
    attributes: ["Size", "Color", "Fit", "Material"],
    status: "Active",
  },
  {
    id: 3,
    category: "Hoodies",
    attributes: ["Size", "Color", "Material"],
    status: "Active",
  },
  {
    id: 4,
    category: "Dresses",
    attributes: ["Size", "Color", "Pattern", "Material"],
    status: "Active",
  },
  {
    id: 5,
    category: "Shoes",
    attributes: ["Size", "Color", "Material"],
    status: "Inactive",
  },
  {
    id: 6,
    category: "Accessories",
    attributes: ["Color", "Material", "Brand"],
    status: "Active",
  },
];

const emptyForm = {
  category: "",
  attributes: [],
  status: "Active",
};

export default function CategoryAttributesPage() {
  const [mappings, setMappings] = useState(initialMappings);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredMappings = useMemo(() => {
    return mappings.filter((mapping) => {
      const query = search.toLowerCase();

      const matchesSearch =
        mapping.category.toLowerCase().includes(query) ||
        mapping.attributes.some((attribute) =>
          attribute.toLowerCase().includes(query)
        );

      const matchesStatus =
        filter === "All" || mapping.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [mappings, search, filter]);

  const activeCount = mappings.filter(
    (mapping) => mapping.status === "Active"
  ).length;

  const totalAssignments = mappings.reduce(
    (sum, mapping) => sum + mapping.attributes.length,
    0
  );

  const openAddModal = () => {
    setEditingMapping(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (mapping) => {
    setEditingMapping(mapping);
    setForm({
      category: mapping.category,
      attributes: [...mapping.attributes],
      status: mapping.status,
    });
    setModalOpen(true);
  };

  const toggleAttribute = (attribute) => {
    setForm((prev) => ({
      ...prev,
      attributes: prev.attributes.includes(attribute)
        ? prev.attributes.filter((item) => item !== attribute)
        : [...prev.attributes, attribute],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.category || form.attributes.length === 0) {
      alert("Select a category and at least one attribute.");
      return;
    }

    const duplicate = mappings.some(
      (mapping) =>
        mapping.category === form.category &&
        mapping.id !== editingMapping?.id
    );

    if (duplicate) {
      alert("This category already has an attribute mapping. Please edit it.");
      return;
    }

    if (editingMapping) {
      setMappings((prev) =>
        prev.map((mapping) =>
          mapping.id === editingMapping.id
            ? { ...mapping, ...form }
            : mapping
        )
      );
    } else {
      setMappings((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...form,
        },
      ]);
    }

    setModalOpen(false);
    setEditingMapping(null);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (
      !window.confirm(
        "Are you sure you want to remove this category attribute mapping?"
      )
    ) {
      return;
    }

    setMappings((prev) => prev.filter((mapping) => mapping.id !== id));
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
            Assign and manage product attributes for each category.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
        >
          <Plus size={18} />
          Add Mapping
        </button>
      </div>

      {/* Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Preview mode:</strong> These mappings currently use local
        frontend state. Backend synchronization is not enabled yet.
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            title: "Total Mappings",
            value: mappings.length,
            icon: Link2,
            color: "bg-red-50 text-red-600",
          },
          {
            title: "Active Mappings",
            value: activeCount,
            icon: CheckCircle2,
            color: "bg-green-50 text-green-600",
          },
          {
            title: "Attribute Assignments",
            value: totalAssignments,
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
                {item.value}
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
              Category Attribute Mappings
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredMappings.length} mappings found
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
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Assigned Attributes</th>
                <th className="px-6 py-4 font-semibold">Total</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredMappings.map((mapping) => (
                <tr key={mapping.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                        <FolderTree size={19} />
                      </div>
                      <span className="text-sm font-semibold text-gray-900">
                        {mapping.category}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex max-w-lg flex-wrap gap-2">
                      {mapping.attributes.map((attribute) => (
                        <span
                          key={attribute}
                          className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600"
                        >
                          {attribute}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-gray-700">
                    {mapping.attributes.length}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        mapping.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {mapping.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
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
                        aria-label="Delete mapping"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMappings.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center">
                    <Link2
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
          onClick={() => setModalOpen(false)}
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
                  Select a category and assign its attributes.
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

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Select Category
                </label>

                <div className="relative">
                  <select
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full appearance-none rounded-xl border border-gray-200 px-4 py-3 pr-10 text-sm outline-none focus:border-red-400"
                  >
                    <option value="">Choose Category</option>
                    {availableCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-700">
                    Assign Attributes
                  </label>
                  <span className="text-xs text-gray-400">
                    {form.attributes.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {availableAttributes.map((attribute) => {
                    const selected = form.attributes.includes(attribute);

                    return (
                      <label
                        key={attribute}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                          selected
                            ? "border-red-200 bg-red-50"
                            : "border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleAttribute(attribute)}
                          className="h-4 w-4 accent-red-600"
                        />

                        <span
                          className={`text-sm font-medium ${
                            selected ? "text-red-700" : "text-gray-600"
                          }`}
                        >
                          {attribute}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Mapping Status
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
                  {editingMapping ? "Save Changes" : "Create Mapping"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
