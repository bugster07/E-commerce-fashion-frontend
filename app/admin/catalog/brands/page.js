
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tags,
  CheckCircle2,
  Building2,
  ImagePlus,
  ExternalLink,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const BRANDS_API = "catalog/brands/";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  logo: "",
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
        const message = Array.isArray(value)
          ? value.join(", ")
          : typeof value === "object"
            ? JSON.stringify(value)
            : String(value);

        return `${key}: ${message}`;
      })
      .join(" | ");
  }

  if (error?.status === 409) {
    return "This brand is associated with products and cannot be deleted.";
  }

  return error?.message || "Something went wrong. Please try again.";
}

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchBrands = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest(
        `${BRANDS_API}?page_size=100&ordering=name`
      );

      setBrands(getList(response));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  const filteredBrands = useMemo(() => {
    const query = search.trim().toLowerCase();

    return brands.filter((brand) => {
      const matchesSearch =
        (brand.name || "").toLowerCase().includes(query) ||
        (brand.slug || "").toLowerCase().includes(query) ||
        (brand.description || "").toLowerCase().includes(query);

      const isActive = brand.is_active !== false;

      const matchesStatus =
        filter === "All" ||
        (filter === "Active" && isActive) ||
        (filter === "Inactive" && !isActive);

      return matchesSearch && matchesStatus;
    });
  }, [brands, search, filter]);

  const activeCount = brands.filter(
    (brand) => brand.is_active !== false
  ).length;

  const totalProducts = brands.reduce(
    (sum, brand) => sum + (Number(brand.products_count) || 0),
    0
  );

  const openAddModal = () => {
    setEditingBrand(null);
    setForm(emptyForm);
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (brand) => {
    setEditingBrand(brand);

    setForm({
      name: brand.name || "",
      slug: brand.slug || "",
      description: brand.description || "",
      logo: brand.logo || "",
      is_active: brand.is_active !== false,
    });

    setModalError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingBrand(null);
    setForm(emptyForm);
    setModalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    const name = form.name.trim();
    const slug = form.slug.trim();

    if (!name || !slug) {
      setModalError("Brand name and slug are required.");
      return;
    }

    const duplicate = brands.some(
      (brand) =>
        (brand.slug || "").toLowerCase() === slug.toLowerCase() &&
        brand.id !== editingBrand?.id
    );

    if (duplicate) {
      setModalError("A brand with this slug already exists.");
      return;
    }

    const payload = {
      name,
      slug,
      description: form.description.trim(),
      logo: form.logo.trim() || null,
      is_active: Boolean(form.is_active),
    };

    try {
      setSaving(true);

      if (editingBrand) {
        await apiRequest(`${BRANDS_API}${editingBrand.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest(BRANDS_API, {
          method: "POST",
          body: payload,
        });
      }

      setModalOpen(false);
      setEditingBrand(null);
      setForm(emptyForm);

      await fetchBrands();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (brand) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${brand.name}"?`
      )
    ) {
      return;
    }

    setDeletingId(brand.id);
    setError("");

    try {
      await apiRequest(`${BRANDS_API}${brand.id}/`, {
        method: "DELETE",
      });

      await fetchBrands();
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
            SUPER ADMIN / CATALOG / BRANDS
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Brands Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage product brands, logos and brand information.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchBrands}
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
          >
            <Plus size={18} />
            Add Brand
          </button>
        </div>
      </div>

      {/* API Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Unable to load or update brands
            </p>
            <p className="mt-1 break-words">{error}</p>
          </div>

          <button
            type="button"
            onClick={fetchBrands}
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
            title: "Total Brands",
            value: brands.length,
            icon: Tags,
            color: "bg-red-50 text-red-600",
          },
          {
            title: "Active Brands",
            value: activeCount,
            icon: CheckCircle2,
            color: "bg-green-50 text-green-600",
          },
          {
            title: "Products Across Brands",
            value: totalProducts,
            icon: Building2,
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

      {/* Brands Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Brands
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {loading
                ? "Loading brands..."
                : `${filteredBrands.length} brands found`}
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
                placeholder="Search brands..."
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
          <table className="w-full min-w-[800px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Brand</th>
                <th className="px-6 py-4 font-semibold">Slug</th>
                <th className="px-6 py-4 font-semibold">Description</th>
                <th className="px-6 py-4 font-semibold">Products</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-14 text-center text-sm text-gray-500"
                  >
                    Loading brands...
                  </td>
                </tr>
              ) : filteredBrands.length > 0 ? (
                filteredBrands.map((brand) => {
                  const isActive = brand.is_active !== false;

                  return (
                    <tr
                      key={brand.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              brand.logo ||
                              "https://placehold.co/100x100?text=B"
                            }
                            alt={`${brand.name} logo`}
                            className="h-11 w-11 rounded-xl border border-gray-100 bg-white object-contain p-1"
                          />

                          <span className="text-sm font-semibold text-gray-900">
                            {brand.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {brand.slug || "—"}
                      </td>

                      <td className="max-w-xs px-6 py-4 text-sm text-gray-500">
                        <p className="line-clamp-2">
                          {brand.description || "—"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-gray-700">
                        {brand.products_count ?? 0}
                      </td>

                      <td className="px-6 py-4">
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

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(brand)}
                            aria-label="Edit brand"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(brand)}
                            disabled={deletingId === brand.id}
                            aria-label="Delete brand"
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingId === brand.id ? (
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
                  <td colSpan="6" className="px-6 py-14 text-center">
                    <Tags
                      size={30}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-semibold text-gray-700">
                      No brands found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or add a new brand.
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
                  {editingBrand ? "Edit Brand" : "Add New Brand"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the brand details below.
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
                <p className="break-words">{modalError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Brand Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;

                    setForm((prev) => ({
                      ...prev,
                      name,
                      slug: makeSlug(name),
                    }));
                  }}
                  placeholder="e.g. Nike"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Brand Slug
                </label>

                <input
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm({ ...form, slug: e.target.value })
                  }
                  placeholder="e.g. nike"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Logo Image URL
                </label>

                <div className="relative">
                  <ImagePlus
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="url"
                    value={form.logo}
                    onChange={(e) =>
                      setForm({ ...form, logo: e.target.value })
                    }
                    placeholder="https://example.com/logo.png"
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-400"
                  />
                </div>

                {form.logo && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={form.logo}
                      alt="Brand logo preview"
                      className="h-12 w-12 rounded-xl border border-gray-200 object-contain p-1"
                    />

                    <a
                      href={form.logo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-600"
                    >
                      Preview image <ExternalLink size={13} />
                    </a>
                  </div>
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
                  placeholder="Write a short brand description..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Status
                </label>

                <select
                  value={form.is_active ? "Active" : "Inactive"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_active: e.target.value === "Active",
                    })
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
                    : editingBrand
                      ? "Save Changes"
                      : "Create Brand"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
