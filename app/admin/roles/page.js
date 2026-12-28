
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Shield,
  Users,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";

const initialRoles = [
  {
    id: "1",
    name: "Super Admin",
    description: "Full access to all platform modules and configurations.",
    users: 2,
    permissions: 14,
    status: "Active",
    system: true,
  },
  {
    id: "2",
    name: "Admin",
    description: "Manage platform operations, products and orders.",
    users: 5,
    permissions: 10,
    status: "Active",
    system: true,
  },
  {
    id: "3",
    name: "Store Manager",
    description: "Manage store operations, inventory and orders.",
    users: 8,
    permissions: 7,
    status: "Active",
    system: false,
  },
  {
    id: "4",
    name: "Product Manager",
    description: "Manage products, categories and product inventory.",
    users: 4,
    permissions: 5,
    status: "Active",
    system: false,
  },
  {
    id: "5",
    name: "Order Manager",
    description: "View and process customer orders.",
    users: 3,
    permissions: 4,
    status: "Active",
    system: false,
  },
  {
    id: "6",
    name: "Support Staff",
    description: "Handle customer queries and support operations.",
    users: 6,
    permissions: 3,
    status: "Inactive",
    system: false,
  },
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

export default function RolesPage() {
  const [roles, setRoles] = useState(initialRoles);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);

  const emptyForm = {
    name: "",
    description: "",
    status: "Active",
  };

  const [form, setForm] = useState(emptyForm);

  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchesSearch =
        `${role.name} ${role.description}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || role.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [roles, search, statusFilter]);

  const activeRoles = roles.filter((role) => role.status === "Active").length;
  const totalUsers = roles.reduce((sum, role) => sum + role.users, 0);

  const openAddModal = () => {
    setEditingRole(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (role) => {
    if (role.system) {
      alert("System roles cannot be edited in this preview.");
      return;
    }

    setEditingRole(role);
    setForm({
      name: role.name,
      description: role.description,
      status: role.status,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingRole) {
      setRoles((prev) =>
        prev.map((role) =>
          role.id === editingRole.id ? { ...role, ...form } : role
        )
      );
    } else {
      setRoles((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          ...form,
          users: 0,
          permissions: 0,
          system: false,
        },
      ]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingRole(null);
  };

  const handleDelete = (role) => {
    if (role.system) {
      alert("System roles cannot be deleted.");
      return;
    }

    if (role.users > 0) {
      alert("This role has assigned users. Reassign them before deleting.");
      return;
    }

    if (!window.confirm(`Delete the ${role.name} role?`)) return;

    setRoles((prev) => prev.filter((item) => item.id !== role.id));
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roles</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create roles and manage access levels across the platform.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus size={17} />
          Create Role
        </button>
      </div>

      {/* Demo Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">Preview Mode</p>
        <p className="mt-1 text-xs text-amber-700">
          Role changes are temporary frontend state and are not saved to the
          backend or database.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Roles</p>
            <Shield size={21} className="text-red-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{roles.length}</p>
          <p className="mt-1 text-xs text-gray-400">Defined access roles</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Active Roles</p>
            <CheckCircle2 size={21} className="text-green-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{activeRoles}</p>
          <p className="mt-1 text-xs text-gray-400">Currently active</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Assigned Users</p>
            <Users size={21} className="text-blue-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{totalUsers}</p>
          <p className="mt-1 text-xs text-gray-400">Across listed roles</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">System Roles</p>
            <LockKeyhole size={21} className="text-purple-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {roles.filter((role) => role.system).length}
          </p>
          <p className="mt-1 text-xs text-gray-400">Protected default roles</p>
        </div>
      </div>

      {/* Roles Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-gray-900">All Roles</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredRoles.length} roles found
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
                placeholder="Search roles..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 sm:w-64"
              />
            </div>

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
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Assigned Users</th>
                <th className="px-5 py-4">Permissions</th>
                <th className="px-5 py-4">Role Type</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredRoles.map((role) => (
                <tr key={role.id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {role.name}
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-gray-500">
                      {role.description}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Users size={16} className="text-gray-400" />
                      {role.users} users
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-700">
                    {role.permissions} permissions
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      role.system
                        ? "bg-purple-50 text-purple-700"
                        : "bg-blue-50 text-blue-700"
                    }`}>
                      {role.system ? "System" : "Custom"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      role.status === "Active"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                      {role.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/roles/${role.id}`}
                        title="View role"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100"
                      >
                        <Eye size={16} />
                      </Link>

                      <button
                        onClick={() => openEditModal(role)}
                        title="Edit role"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(role)}
                        title="Delete role"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRoles.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <Shield size={35} className="mx-auto text-gray-300" />
                    <p className="mt-3 font-semibold text-gray-700">
                      No roles found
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

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editingRole ? "Edit Role" : "Create New Role"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Configure role information.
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
                Role Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Content Manager"
                className={inputClass}
              />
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
                placeholder="Describe the responsibilities of this role..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-700">
              You can configure the role's permissions from its detail page
              after creating it.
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
                {editingRole ? "Save Changes" : "Create Role"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
