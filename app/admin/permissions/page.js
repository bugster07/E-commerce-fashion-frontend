
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ShieldCheck,
  LockKeyhole,
  Users,
  Package,
  ShoppingCart,
  Warehouse,
  Settings,
  Store,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
} from "lucide-react";

const initialPermissions = [
  { id: 1, name: "View Dashboard", key: "dashboard.view", module: "Dashboard", description: "Access dashboard and view statistics.", roles: 4, status: "Active" },
  { id: 2, name: "View Orders", key: "orders.view", module: "Orders", description: "View and access order records.", roles: 3, status: "Active" },
  { id: 3, name: "Manage Orders", key: "orders.manage", module: "Orders", description: "Manage and update order status.", roles: 2, status: "Active" },
  { id: 4, name: "View Products", key: "products.view", module: "Catalog", description: "View product catalogue.", roles: 3, status: "Active" },
  { id: 5, name: "Manage Products", key: "products.manage", module: "Catalog", description: "Create, update and delete products.", roles: 2, status: "Active" },
  { id: 6, name: "Manage Categories", key: "categories.manage", module: "Catalog", description: "Manage product categories.", roles: 2, status: "Active" },
  { id: 7, name: "View Inventory", key: "inventory.view", module: "Inventory", description: "View inventory and stock levels.", roles: 3, status: "Active" },
  { id: 8, name: "Manage Inventory", key: "inventory.manage", module: "Inventory", description: "Adjust stock and manage inventory.", roles: 2, status: "Active" },
  { id: 9, name: "View Tenants", key: "tenants.view", module: "Tenants", description: "View registered tenants.", roles: 2, status: "Active" },
  { id: 10, name: "Manage Tenants", key: "tenants.manage", module: "Tenants", description: "Manage tenant accounts and settings.", roles: 1, status: "Active" },
  { id: 11, name: "Manage Staff", key: "staff.manage", module: "Staff", description: "Manage staff accounts.", roles: 2, status: "Active" },
  { id: 12, name: "Manage Roles", key: "roles.manage", module: "Roles", description: "Create and update user roles.", roles: 1, status: "Active" },
  { id: 13, name: "Manage Permissions", key: "permissions.manage", module: "Permissions", description: "Manage system permissions.", roles: 1, status: "Active" },
  { id: 14, name: "Manage Settings", key: "settings.manage", module: "Settings", description: "Manage platform configuration.", roles: 1, status: "Active" },
];

const modules = [
  "Dashboard",
  "Orders",
  "Catalog",
  "Inventory",
  "Tenants",
  "Staff",
  "Roles",
  "Permissions",
  "Settings",
];

const moduleIcons = {
  Dashboard: ShieldCheck,
  Orders: ShoppingCart,
  Catalog: Package,
  Inventory: Warehouse,
  Tenants: Store,
  Staff: Users,
  Roles: LockKeyhole,
  Permissions: ShieldCheck,
  Settings: Settings,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState(initialPermissions);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingPermission, setEditingPermission] = useState(null);
  const [selectedPermission, setSelectedPermission] = useState(null);

  const emptyForm = {
    name: "",
    key: "",
    module: "Dashboard",
    description: "",
    status: "Active",
  };

  const [form, setForm] = useState(emptyForm);

  const filteredPermissions = useMemo(() => {
    return permissions.filter((permission) => {
      const matchesSearch =
        `${permission.name} ${permission.key} ${permission.description}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesModule =
        moduleFilter === "All" || permission.module === moduleFilter;

      const matchesStatus =
        statusFilter === "All" || permission.status === statusFilter;

      return matchesSearch && matchesModule && matchesStatus;
    });
  }, [permissions, search, moduleFilter, statusFilter]);

  const activeCount = permissions.filter(
    (permission) => permission.status === "Active"
  ).length;

  const openAddModal = () => {
    setEditingPermission(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (permission) => {
    setEditingPermission(permission);
    setForm({
      name: permission.name,
      key: permission.key,
      module: permission.module,
      description: permission.description,
      status: permission.status,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingPermission) {
      setPermissions((prev) =>
        prev.map((permission) =>
          permission.id === editingPermission.id
            ? { ...permission, ...form }
            : permission
        )
      );
    } else {
      setPermissions((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...form,
          roles: 0,
        },
      ]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingPermission(null);
  };

  const deletePermission = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this permission?"
    );

    if (!confirmed) return;

    setPermissions((prev) =>
      prev.filter((permission) => permission.id !== id)
    );
    setSelectedPermission(null);
  };

  const toggleStatus = (id) => {
    setPermissions((prev) =>
      prev.map((permission) =>
        permission.id === id
          ? {
              ...permission,
              status:
                permission.status === "Active" ? "Inactive" : "Active",
            }
          : permission
      )
    );
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Permissions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage system permissions and control access to platform modules.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Plus size={17} />
          Add Permission
        </button>
      </div>

      {/* Preview Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">Preview Mode</p>
        <p className="mt-1 text-xs text-amber-700">
          Permission changes are currently managed in frontend state only.
          They are not saved to the backend or database.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Permissions</p>
            <ShieldCheck className="text-red-600" size={21} />
          </div>
          <h3 className="mt-3 text-2xl font-bold text-gray-900">
            {permissions.length}
          </h3>
          <p className="mt-1 text-xs text-gray-400">Defined system permissions</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Active Permissions</p>
            <Check className="text-green-600" size={21} />
          </div>
          <h3 className="mt-3 text-2xl font-bold text-gray-900">
            {activeCount}
          </h3>
          <p className="mt-1 text-xs text-gray-400">Currently active</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Inactive Permissions</p>
            <X className="text-amber-600" size={21} />
          </div>
          <h3 className="mt-3 text-2xl font-bold text-gray-900">
            {permissions.length - activeCount}
          </h3>
          <p className="mt-1 text-xs text-gray-400">Currently disabled</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Modules</p>
            <Package className="text-blue-600" size={21} />
          </div>
          <h3 className="mt-3 text-2xl font-bold text-gray-900">
            {new Set(permissions.map((item) => item.module)).size}
          </h3>
          <p className="mt-1 text-xs text-gray-400">Modules with permissions</p>
        </div>
      </div>

      {/* Module Overview */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-bold text-gray-900">Permissions by Module</h2>
          <p className="mt-1 text-xs text-gray-500">
            Browse permissions grouped by platform module.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {modules.map((module) => {
            const Icon = moduleIcons[module];
            const count = permissions.filter(
              (item) => item.module === module
            ).length;

            return (
              <button
                key={module}
                onClick={() =>
                  setModuleFilter(
                    moduleFilter === module ? "All" : module
                  )
                }
                className={`rounded-xl border p-4 text-left transition ${
                  moduleFilter === module
                    ? "border-red-300 bg-red-50"
                    : "border-gray-100 bg-gray-50 hover:border-gray-200 hover:bg-white"
                }`}
              >
                <Icon
                  size={21}
                  className={
                    moduleFilter === module
                      ? "text-red-600"
                      : "text-gray-500"
                  }
                />
                <p className="mt-3 text-sm font-semibold text-gray-800">
                  {module}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {count} permissions
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Permissions Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-gray-900">All Permissions</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredPermissions.length} permissions found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search permissions..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 sm:w-64"
              />
            </div>

            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
            >
              <option value="All">All Modules</option>
              {modules.map((module) => (
                <option key={module} value={module}>
                  {module}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Permission</th>
                <th className="px-5 py-4">Permission Key</th>
                <th className="px-5 py-4">Module</th>
                <th className="px-5 py-4">Assigned Roles</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredPermissions.map((permission) => (
                <tr key={permission.id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {permission.name}
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-gray-500">
                      {permission.description}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <code className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700">
                      {permission.key}
                    </code>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                      {permission.module}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-gray-700">
                    {permission.roles} roles
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(permission.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        permission.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {permission.status}
                    </button>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setSelectedPermission(permission)}
                        title="View details"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100"
                      >
                        <ShieldCheck size={16} />
                      </button>
                      <button
                        onClick={() => openEditModal(permission)}
                        title="Edit permission"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deletePermission(permission.id)}
                        title="Delete permission"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPermissions.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <LockKeyhole
                      size={35}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 font-semibold text-gray-700">
                      No permissions found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editingPermission ? "Edit Permission" : "Add Permission"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Configure permission details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Permission Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Manage Products"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Permission Key
              </label>
              <input
                required
                value={form.key}
                onChange={(e) =>
                  setForm({ ...form, key: e.target.value })
                }
                placeholder="e.g. products.manage"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-gray-400">
                Use a unique identifier such as module.action.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Module
              </label>
              <select
                value={form.module}
                onChange={(e) =>
                  setForm({ ...form, module: e.target.value })
                }
                className={inputClass}
              >
                {modules.map((module) => (
                  <option key={module} value={module}>
                    {module}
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
                placeholder="Describe what this permission allows..."
                className={inputClass}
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
                className={inputClass}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                {editingPermission ? "Save Changes" : "Create Permission"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Details Modal */}
      {selectedPermission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Permission Details
              </h3>
              <button
                onClick={() => setSelectedPermission(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rounded-xl bg-red-50 p-4">
              <ShieldCheck className="mb-2 text-red-600" size={25} />
              <p className="font-bold text-gray-900">
                {selectedPermission.name}
              </p>
              <code className="mt-1 block text-xs text-gray-600">
                {selectedPermission.key}
              </code>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Module</span>
                <span className="font-semibold text-gray-800">
                  {selectedPermission.module}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Assigned Roles</span>
                <span className="font-semibold text-gray-800">
                  {selectedPermission.roles}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Status</span>
                <span className="font-semibold text-gray-800">
                  {selectedPermission.status}
                </span>
              </div>
              <div>
                <p className="text-gray-500">Description</p>
                <p className="mt-1 text-gray-800">
                  {selectedPermission.description || "No description provided."}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedPermission(null)}
              className="w-full rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
