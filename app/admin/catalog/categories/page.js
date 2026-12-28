
"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  FolderTree,
  CheckCircle2,
  Layers3,
  ImagePlus,
  ChevronDown,
  Folder,
} from "lucide-react";

const initialCategories = [
  {
    id: 1,
    name: "Men",
    slug: "men",
    description: "Fashion and clothing for men.",
    image: "https://placehold.co/100x100/f3f4f6/374151?text=Men",
    parent: "None",
    products: 85,
    status: "Active",
  },
  {
    id: 2,
    name: "Women",
    slug: "women",
    description: "Fashion and clothing for women.",
    image: "https://placehold.co/100x100/fce7f3/9d174d?text=Women",
    parent: "None",
    products: 112,
    status: "Active",
  },
  {
    id: 3,
    name: "T-Shirts",
    slug: "t-shirts",
    description: "Casual and oversized t-shirts.",
    image: "https://placehold.co/100x100/f3f4f6/374151?text=Tees",
    parent: "Men",
    products: 42,
    status: "Active",
  },
  {
    id: 4,
    name: "Jeans",
    slug: "jeans",
    description: "Denim and everyday jeans.",
    image: "https://placehold.co/100x100/dbeafe/1e40af?text=Jeans",
    parent: "Men",
    products: 28,
    status: "Active",
  },
  {
    id: 5,
    name: "Dresses",
    slug: "dresses",
    description: "Casual and occasion dresses.",
    image: "https://placehold.co/100x100/fce7f3/9d174d?text=Dress",
    parent: "Women",
    products: 35,
    status: "Active",
  },
  {
    id: 6,
    name: "Accessories",
    slug: "accessories",
    description: "Bags, caps and fashion accessories.",
    image: "https://placehold.co/100x100/fef3c7/92400e?text=Acc",
    parent: "None",
    products: 24,
    status: "Inactive",
  },
];

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
  parent: "None",
  status: "Active",
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const query = search.toLowerCase();

      const matchesSearch =
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" || category.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  const activeCount = categories.filter(
    (category) => category.status === "Active"
  ).length;

  const totalProducts = categories.reduce(
    (sum, category) => sum + category.products,
    0
  );

  const openAddModal = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      parent: category.parent,
      status: category.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const slug = form.slug.trim();

    if (!name || !slug) return;

    if (form.parent === name) {
      alert("A category cannot be its own parent.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.slug.toLowerCase() === slug.toLowerCase() &&
        category.id !== editingCategory?.id
    );

    if (duplicate) {
      alert("A category with this slug already exists.");
      return;
    }

    if (editingCategory) {
      setCategories((prev) =>
        prev.map((category) =>
          category.id === editingCategory.id
            ? { ...category, ...form, name, slug }
            : category
        )
      );
    } else {
      setCategories((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...form,
          name,
          slug,
          products: 0,
        },
      ]);
    }

    setModalOpen(false);
    setEditingCategory(null);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    const category = categories.find((item) => item.id === id);

    const hasChildren = categories.some(
      (item) => item.parent === category?.name
    );

    if (hasChildren) {
      alert("Please reassign or delete its subcategories first.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    setCategories((prev) => prev.filter((item) => item.id !== id));
  };

  const parentOptions = categories.filter(
    (category) => category.id !== editingCategory?.id
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / CATALOG / CATEGORIES
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Categories Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Organize your product catalog with categories and subcategories.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-red-700"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Preview mode:</strong> Category information is currently
        stored in local frontend state and is not saved to the backend.
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            title: "Total Categories",
            value: categories.length,
            icon: FolderTree,
            color: "bg-red-50 text-red-600",
          },
          {
            title: "Active Categories",
            value: activeCount,
            icon: CheckCircle2,
            color: "bg-green-50 text-green-600",
          },
          {
            title: "Products Assigned",
            value: totalProducts,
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

      {/* Category Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Categories
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredCategories.length} categories found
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
                placeholder="Search categories..."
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
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Slug</th>
                <th className="px-6 py-4 font-semibold">Parent Category</th>
                <th className="px-6 py-4 font-semibold">Products</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCategories.map((category) => (
                <tr key={category.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={category.image || "https://placehold.co/100x100?text=C"}
                        alt={category.name}
                        className="h-11 w-11 rounded-xl border border-gray-100 bg-white object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {category.name}
                        </p>
                        <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    {category.slug}
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-2 text-sm text-gray-600">
                      <Folder size={15} className="text-gray-400" />
                      {category.parent}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-gray-700">
                    {category.products}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        category.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {category.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(category)}
                        aria-label="Edit category"
                        className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(category.id)}
                        aria-label="Delete category"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-14 text-center">
                    <FolderTree
                      size={30}
                      className="mx-auto mb-3 text-gray-300"
                    />
                    <p className="font-semibold text-gray-700">
                      No categories found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or add a new category.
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
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure category information.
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
                  Category Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm({
                      ...form,
                      name,
                      slug: name
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, ""),
                    });
                  }}
                  placeholder="e.g. T-Shirts"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category Slug
                </label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm({ ...form, slug: e.target.value })
                  }
                  placeholder="e.g. t-shirts"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Parent Category
                </label>
                <div className="relative">
                  <select
                    value={form.parent}
                    onChange={(e) =>
                      setForm({ ...form, parent: e.target.value })
                    }
                    className="w-full appearance-none rounded-xl border border-gray-200 px-4 py-3 pr-10 text-sm outline-none focus:border-red-400"
                  >
                    <option value="None">None (Main Category)</option>
                    {parentOptions.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category Image URL
                </label>
                <div className="relative">
                  <ImagePlus
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                    placeholder="https://example.com/category.jpg"
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-400"
                  />
                </div>
                {form.image && (
                  <img
                    src={form.image}
                    alt="Category preview"
                    className="mt-3 h-20 w-20 rounded-xl border border-gray-200 object-cover"
                  />
                )}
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
                  placeholder="Write a category description..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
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
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
