
"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tag,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

const initialOptions = [
  { id: 1, name: "Small", value: "S", attribute: "Size", status: "Active" },
  { id: 2, name: "Medium", value: "M", attribute: "Size", status: "Active" },
  { id: 3, name: "Large", value: "L", attribute: "Size", status: "Active" },
  { id: 4, name: "Extra Large", value: "XL", attribute: "Size", status: "Active" },
  { id: 5, name: "Black", value: "#000000", attribute: "Color", status: "Active" },
  { id: 6, name: "White", value: "#FFFFFF", attribute: "Color", status: "Active" },
  { id: 7, name: "Red", value: "#EF4444", attribute: "Color", status: "Inactive" },
  { id: 8, name: "Cotton", value: "cotton", attribute: "Material", status: "Active" },
];

const emptyForm = {
  name: "",
  value: "",
  attribute: "",
  status: "Active",
};

export default function AttributeOptionsPage() {
  const [options, setOptions] = useState(initialOptions);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOption, setEditingOption] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredOptions = useMemo(() => {
    return options.filter((option) => {
      const query = search.toLowerCase();

      const matchesSearch =
        option.name.toLowerCase().includes(query) ||
        option.value.toLowerCase().includes(query) ||
        option.attribute.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || option.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [options, search, filter]);

  const activeCount = options.filter(
    (option) => option.status === "Active"
  ).length;

  const inactiveCount = options.length - activeCount;

  const openAddModal = () => {
    setEditingOption(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (option) => {
    setEditingOption(option);
    setForm({
      name: option.name,
      value: option.value,
      attribute: option.attribute,
      status: option.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.value.trim() || !form.attribute.trim()) {
      return;
    }

    if (editingOption) {
      setOptions((prev) =>
        prev.map((option) =>
          option.id === editingOption.id
            ? { ...option, ...form }
            : option
        )
      );
    } else {
      setOptions((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...form,
        },
      ]);
    }

    setModalOpen(false);
    setForm(emptyForm);
    setEditingOption(null);
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attribute option?"
    );

    if (confirmed) {
      setOptions((prev) => prev.filter((option) => option.id !== id));
    }
  };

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

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
        >
          <Plus size={18} />
          Add Option
        </button>
      </div>

      {/* Demo Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Preview mode:</strong> Changes are stored in local page state
        only. They are not saved to the backend.
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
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
        ].map((card) => {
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
                {card.value}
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
              {filteredOptions.length} options found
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
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Option Name</th>
                <th className="px-6 py-4 font-semibold">Value</th>
                <th className="px-6 py-4 font-semibold">Attribute</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredOptions.map((option) => (
                <tr key={option.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-gray-900">
                      {option.name}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {option.value.startsWith("#") ? (
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-5 w-5 rounded-full border border-gray-200"
                          style={{ backgroundColor: option.value }}
                        />
                        {option.value}
                      </span>
                    ) : (
                      option.value
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                      {option.attribute}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        option.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {option.status}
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
                        aria-label="Delete option"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOptions.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center">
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
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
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
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Option Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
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
                  <option value="Size">Size</option>
                  <option value="Color">Color</option>
                  <option value="Material">Material</option>
                  <option value="Fit">Fit</option>
                </select>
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
                  {editingOption ? "Save Changes" : "Add Option"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
