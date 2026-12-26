
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Eye,
  Check,
  X,
  Trash2,
  Pencil,
  Filter,
  Download,
  Plus,
  MoreHorizontal,
} from "lucide-react";

const initialProducts = [
  {
    id: "PRD-001",
    name: "Premium Oversized T-Shirt",
    vendor: "Urban Threads",
    category: "Clothing",
    price: 899,
    stock: 45,
    status: "Active",
    initials: "OT",
  },
  {
    id: "PRD-002",
    name: "Classic Cotton Shirt",
    vendor: "Style Avenue",
    category: "Clothing",
    price: 1299,
    stock: 28,
    status: "Pending",
    initials: "CS",
  },
  {
    id: "PRD-003",
    name: "Wireless Headphones",
    vendor: "Tech Zone",
    category: "Electronics",
    price: 2499,
    stock: 12,
    status: "Active",
    initials: "WH",
  },
  {
    id: "PRD-004",
    name: "Minimal Wall Clock",
    vendor: "Home Essentials",
    category: "Home & Living",
    price: 699,
    stock: 0,
    status: "Out of Stock",
    initials: "WC",
  },
  {
    id: "PRD-005",
    name: "Graphic Printed Hoodie",
    vendor: "Fashion Hub",
    category: "Clothing",
    price: 1599,
    stock: 18,
    status: "Rejected",
    initials: "GH",
  },
  {
    id: "PRD-006",
    name: "Smart Fitness Watch",
    vendor: "Tech Zone",
    category: "Electronics",
    price: 3499,
    stock: 32,
    status: "Active",
    initials: "FW",
  },
  {
    id: "PRD-007",
    name: "Everyday Casual Sneakers",
    vendor: "Urban Threads",
    category: "Footwear",
    price: 1999,
    stock: 8,
    status: "Pending",
    initials: "SN",
  },
];

const statusStyles = {
  Active: "bg-green-50 text-green-700",
  Pending: "bg-orange-50 text-orange-700",
  Rejected: "bg-red-50 text-red-600",
  "Out of Stock": "bg-gray-100 text-gray-600",
};

export default function ProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const [activeTab, setActiveTab] = useState("All Products");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");

  const counts = {
    all: products.length,
    active: products.filter((p) => p.status === "Active").length,
    pending: products.filter((p) => p.status === "Pending").length,
    rejected: products.filter((p) => p.status === "Rejected").length,
    outOfStock: products.filter((p) => p.status === "Out of Stock").length,
  };

  const categories = [
    "All Categories",
    ...new Set(products.map((p) => p.category)),
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesTab =
        activeTab === "All Products" || product.status === activeTab;

      const term = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(term) ||
        product.vendor.toLowerCase().includes(term) ||
        product.id.toLowerCase().includes(term);

      const matchesCategory =
        category === "All Categories" || product.category === category;

      return matchesTab && matchesSearch && matchesCategory;
    });
  }, [products, activeTab, search, category]);

  const updateStatus = (id, status) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, status } : product
      )
    );
  };

  const deleteProduct = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setProducts((prev) => prev.filter((product) => product.id !== id));
  };

  const stats = [
    {
      title: "Total Products",
      value: counts.all,
      icon: Package,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Active Products",
      value: counts.active,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending Approval",
      value: counts.pending,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Rejected Products",
      value: counts.rejected,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Products Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage, review and monitor marketplace products.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
            <Download size={17} />
            Export
          </button>

          <button className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700">
            <Plus size={17} />
            Add Product
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.title}</p>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-gray-900">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            All Products
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Review and manage products listed by marketplace vendors.
          </p>

          {/* Search and Filters */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or vendor..."
                className="w-full text-sm text-gray-700 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5">
                <Filter size={16} className="text-gray-400" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-transparent text-sm text-gray-600 outline-none"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {[
              "All Products",
              "Active",
              "Pending",
              "Rejected",
              "Out of Stock",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab}
                <span className="ml-2 text-xs text-gray-400">
                  {tab === "All Products"
                    ? counts.all
                    : tab === "Active"
                      ? counts.active
                      : tab === "Pending"
                        ? counts.pending
                        : tab === "Rejected"
                          ? counts.rejected
                          : counts.outOfStock}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Product</th>
                <th className="px-6 py-4 font-medium">Vendor</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Price</th>
                <th className="px-6 py-4 font-medium">Stock</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-sm font-semibold text-red-600">
                        {product.initials}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {product.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {product.vendor}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {product.category}
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                    ₹{product.price.toLocaleString("en-IN")}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`text-sm font-medium ${
                        product.stock === 0
                          ? "text-red-600"
                          : product.stock <= 10
                            ? "text-orange-600"
                            : "text-gray-700"
                      }`}
                    >
                      {product.stock} units
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[product.status]}`}
                    >
                      {product.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        title="View product"
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit product"
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Pencil size={16} />
                      </button>

                      {product.status === "Pending" && (
                        <>
                          <button
                            title="Approve product"
                            onClick={() =>
                              updateStatus(product.id, "Active")
                            }
                            className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                          >
                            <Check size={17} />
                          </button>

                          <button
                            title="Reject product"
                            onClick={() =>
                              updateStatus(product.id, "Rejected")
                            }
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          >
                            <X size={17} />
                          </button>
                        </>
                      )}

                      <button
                        title="Delete product"
                        onClick={() => deleteProduct(product.id)}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>

                      <button
                        title="More options"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredProducts.length} of {products.length} products
          </p>
          <p className="text-xs text-gray-400">Demo data</p>
        </div>
      </div>
    </div>
  );
}
