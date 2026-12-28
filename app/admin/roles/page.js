
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const ROLES_API = "/authorization/roles/";
const ROLE_DETAIL_API = (id) => `/authorization/roles/${id}/`;

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

const emptyForm = {
  name: "",
  code: "",
  description: "",
  status: "Active",
};

const getErrorMessage = (error) => {
  if (typeof error === "string") return error;

  const data = error?.data;

  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat().find(Boolean);
    if (firstError) {
      return typeof firstError === "string"
        ? firstError
        : "Please check the submitted information.";
    }
  }

  return error?.message || "Something went wrong. Please try again.";
};

const slugify = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const normalizeRole = (role) => ({
  ...role,
  status: role.is_active ? "Active" : "Inactive",
  system: Boolean(role.is_system_role),
  permissions: Number(role.permission_count || 0),
});

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(ROLES_API);

      const records = Array.isArray(response)
        ? response
        : Array.isArray(response?.results)
          ? response.results
          : [];

      setRoles(records.map(normalizeRole));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchesSearch =
        `${role.name || ""} ${role.description || ""} ${role.code || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || role.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [roles, search, statusFilter]);

  const activeRoles = roles.filter(
    (role) => role.is_active
  ).length;

  const systemRoles = roles.filter(
    (role) => role.is_system_role
  ).length;

  const totalPermissions = roles.reduce(
    (sum, role) => sum + Number(role.permission_count || 0),
    0
  );

  const openAddModal = () => {
    setEditingRole(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (role) => {
    if (role.is_system_role) {
      setError("System roles are protected and cannot be edited here.");
      return;
    }

    setEditingRole(role);

    setForm({
      name: role.name || "",
      code: role.code || "",
      description: role.description || "",
      status: role.is_active ? "Active" : "Inactive",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingRole(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const code = form.code.trim();
    const description = form.description.trim();

    if (!name || !code) {
      setError("Role name and role code are required.");
      return;
    }

    const payload = {
      name,
      code,
      description,
      is_active: form.status === "Active",
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingRole) {
        await apiRequest(ROLE_DETAIL_API(editingRole.id), {
          method: "PATCH",
          body: {
            name: payload.name,
            description: payload.description,
            is_active: payload.is_active,
          },
        });

        setSuccess("Role updated successfully.");
      } else {
        await apiRequest(ROLES_API, {
          method: "POST",
          body: payload,
        });

        setSuccess("Role created successfully.");
      }

      setShowModal(false);
      setEditingRole(null);
      setForm(emptyForm);

      await loadRoles();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (role) => {
    if (role.is_system_role) {
      setError("System roles cannot be deleted.");
      return;
    }

    const confirmed = window.confirm(
      `Delete the "${role.name}" role? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(role.id);
      setError("");
      setSuccess("");

      await apiRequest(ROLE_DETAIL_API(role.id), {
        method: "DELETE",
      });

      setSuccess(`${role.name} deleted successfully.`);

      await loadRoles();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleNameChange = (value) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      ...(editingRole ? {} : { code: slugify(value) }),
    }));
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Roles
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create roles and manage access levels across the platform.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadRoles}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={17} />
            Create Role
          </button>
        </div>
      </div>

      {/* API Error */}
      {error && !showModal && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1">{error}</p>
          </div>

          <button
            onClick={() => setError("")}
            className="text-red-500"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {success}
          </div>

          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Roles</p>
            <Shield size={21} className="text-red-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-gray-900">
            {loading ? "—" : roles.length}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Defined access roles
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Active Roles</p>
            <CheckCircle2 size={21} className="text-green-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-gray-900">
            {loading ? "—" : activeRoles}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Currently active
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Permissions</p>
            <Users size={21} className="text-blue-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-gray-900">
            {loading ? "—" : totalPermissions}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Across listed roles
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">System Roles</p>
            <LockKeyhole size={21} className="text-purple-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-gray-900">
            {loading ? "—" : systemRoles}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Protected default roles
          </p>
        </div>
      </div>

      {/* Roles Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              All Roles
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {loading ? "Loading roles..." : `${filteredRoles.length} roles found`}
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
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
                      <RefreshCw size={18} className="animate-spin" />
                      Loading roles...
                    </div>
                  </td>
                </tr>
              ) : filteredRoles.length > 0 ? (
                filteredRoles.map((role) => (
                  <tr
                    key={role.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {role.name}
                      </p>

                      <p className="mt-1 max-w-xs text-xs text-gray-500">
                        {role.description || "No description provided"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Code: {role.code}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Users size={16} />
                        —
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        Not provided by API
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {role.permission_count ?? 0} permissions
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          role.is_system_role
                            ? "bg-purple-50 text-purple-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {role.is_system_role ? "System" : "Custom"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          role.is_active
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {role.is_active ? "Active" : "Inactive"}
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
                          disabled={role.is_system_role}
                          title={
                            role.is_system_role
                              ? "System roles are protected"
                              : "Edit role"
                          }
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(role)}
                          disabled={
                            role.is_system_role ||
                            deletingId === role.id
                          }
                          title={
                            role.is_system_role
                              ? "System roles cannot be deleted"
                              : "Delete role"
                          }
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {deletingId === role.id ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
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
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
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
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Role Name
              </label>

              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Content Manager"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Role Code
              </label>

              <input
                required
                maxLength={50}
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value })
                }
                placeholder="e.g. content_manager"
                disabled={Boolean(editingRole)}
                className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500`}
              />

              <p className="mt-1 text-xs text-gray-400">
                Unique identifier used by the authorization system.
              </p>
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
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-700">
              You can configure the role's permissions from its detail page
              after creating it.
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving && (
                  <RefreshCw size={15} className="animate-spin" />
                )}

                {saving
                  ? "Saving..."
                  : editingRole
                    ? "Save Changes"
                    : "Create Role"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
