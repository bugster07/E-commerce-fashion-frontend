"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShieldCheck,
  LockKeyhole,
  Users,
  Plus,
  Trash2,
  X,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

const errText = (e) =>
  e?.message || "Something went wrong. Please try again.";

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [selectedRole, setSelectedRole] = useState("");
  const [selectedCodes, setSelectedCodes] = useState([]);

  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    is_active: true,
  });

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const [permissionData, roleData] = await Promise.all([
        apiRequest("/authorization/permissions/"),
        apiRequest("/authorization/roles/"),
      ]);

      setPermissions(
        Array.isArray(permissionData) ? permissionData : []
      );

      setRoles(Array.isArray(roleData) ? roleData : []);
    } catch (e) {
      setError(errText(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const modules = [
    ...new Set(
      permissions.map((p) => p.module).filter(Boolean)
    ),
  ];

  const filtered = useMemo(
    () =>
      permissions.filter(
        (p) =>
          (moduleFilter === "All" || p.module === moduleFilter) &&
          `${p.name || ""} ${p.code || ""} ${
            p.description || ""
          }`
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [permissions, moduleFilter, search]
  );

  const selected = roles.find(
    (r) => r.id === selectedRole
  );

  const openRole = async (role) => {
    setSelectedRole(role.id);

    try {
      const data = await apiRequest(
        `/authorization/roles/${role.id}/`
      );

      setSelectedCodes(
        (data.permissions || []).map((p) => p.code)
      );
    } catch (e) {
      setError(errText(e));
    }
  };

  const toggle = (code) => {
    setSelectedCodes((old) =>
      old.includes(code)
        ? old.filter((item) => item !== code)
        : [...old, code]
    );
  };

  const save = async () => {
    setSaving(true);
    setError("");

    try {
      const data = await apiRequest(
        `/authorization/roles/${selectedRole}/permissions/`,
        {
          method: "POST",
          body: {
            permission_codes: selectedCodes,
          },
        }
      );

      setSelectedCodes(
        (data.permissions || []).map((p) => p.code)
      );

      setRoles((old) =>
        old.map((r) =>
          r.id === selectedRole
            ? { ...r, ...data }
            : r
        )
      );
    } catch (e) {
      setError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const data = await apiRequest(
        "/authorization/roles/",
        {
          method: "POST",
          body: form,
        }
      );

      setRoles((old) => [...old, data]);
      setShowModal(false);

      setForm({
        name: "",
        code: "",
        description: "",
        is_active: true,
      });

      openRole(data);
    } catch (e) {
      setError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (role) => {
    if (
      role.is_system_role ||
      !confirm(`Delete role "${role.name}"?`)
    ) {
      return;
    }

    setSaving(true);

    try {
      await apiRequest(
        `/authorization/roles/${role.id}/`,
        {
          method: "DELETE",
        }
      );

      setRoles((old) =>
        old.filter((r) => r.id !== role.id)
      );

      if (selectedRole === role.id) {
        setSelectedRole("");
        setSelectedCodes([]);
      }
    } catch (e) {
      setError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  const patch = async (role, body) => {
    setSaving(true);

    try {
      const data = await apiRequest(
        `/authorization/roles/${role.id}/`,
        {
          method: "PATCH",
          body,
        }
      );

      setRoles((old) =>
        old.map((r) =>
          r.id === role.id
            ? { ...r, ...data }
            : r
        )
      );
    } catch (e) {
      setError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Permissions
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage system roles and control access to platform modules.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            Add Role
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-800">
          Backend-defined permissions
        </p>

        <p className="mt-1 text-xs text-blue-700">
          Permission records are read-only. You can create roles
          and synchronize permission codes assigned to each role.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Total Permissions", permissions.length, ShieldCheck],
          ["Total Roles", roles.length, LockKeyhole],
          [
            "Active Roles",
            roles.filter((r) => r.is_active).length,
            Users,
          ],
        ].map(([title, value, Icon]) => (
          <div
            key={title}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <Icon className="text-red-600" size={21} />

            <p className="mt-3 text-sm text-gray-500">
              {title}
            </p>

            <h3 className="mt-1 text-2xl font-bold text-gray-900">
              {loading ? "—" : value}
            </h3>
          </div>
        ))}
      </div>

      {/* Roles */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          Roles
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Select a role to manage its assigned permissions.
        </p>

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-400">
            Loading...
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {roles.map((role) => (
              <div
                key={role.id}
                className={`rounded-xl border p-4 ${
                  selectedRole === role.id
                    ? "border-red-300 bg-red-50/50"
                    : "border-gray-100"
                }`}
              >
                <button
                  onClick={() => openRole(role)}
                  className="w-full text-left"
                >
                  <div className="flex justify-between gap-2">
                    <b className="text-sm text-gray-900">
                      {role.name}
                    </b>

                    {role.is_system_role && (
                      <span className="text-[10px] text-blue-700">
                        System
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-gray-500">
                    {role.code}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {role.permission_count ?? "—"} permissions ·{" "}
                    {role.is_active ? "Active" : "Inactive"}
                  </p>
                </button>

                <div className="mt-3 flex gap-3 border-t pt-3">
                  <button
                    onClick={() => openRole(role)}
                    className="text-xs font-semibold text-red-600"
                  >
                    Manage access
                  </button>

                  <button
                    onClick={() =>
                      patch(role, {
                        is_active: !role.is_active,
                      })
                    }
                    className="ml-auto text-xs text-gray-600"
                  >
                    {role.is_active ? "Deactivate" : "Activate"}
                  </button>

                  {!role.is_system_role && (
                    <button
                      onClick={() => remove(role)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Selected role permissions */}
      {selected && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900">
                Access for {selected.name}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Select permission codes and save.
              </p>
            </div>

            <button
              disabled={saving}
              onClick={save}
              className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Permissions"}
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search permissions..."
                className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm"
              />
            </div>

            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="rounded-xl border bg-white px-3 py-2.5 text-sm"
            >
              <option>All</option>

              {modules.map((module) => (
                <option key={module}>{module}</option>
              ))}
            </select>
          </div>

          <div className="mt-4 divide-y rounded-xl border">
            {filtered.map((permission) => (
              <label
                key={permission.code}
                className="flex cursor-pointer items-start gap-3 p-4 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selectedCodes.includes(permission.code)}
                  onChange={() => toggle(permission.code)}
                  className="mt-1 accent-red-600"
                />

                <span className="min-w-0 flex-1">
                  <b className="block text-sm text-gray-800">
                    {permission.name}
                  </b>

                  <code className="mt-1 block text-xs text-gray-500">
                    {permission.code}
                  </code>

                  {permission.description && (
                    <span className="mt-1 block text-xs text-gray-400">
                      {permission.description}
                    </span>
                  )}
                </span>

                <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs">
                  {permission.module || "General"}
                </span>
              </label>
            ))}

            {!filtered.length && (
              <p className="p-8 text-center text-sm text-gray-400">
                No permissions found.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Permission catalogue */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          System Permission Catalogue
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Read-only list returned by the backend.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search permissions..."
              className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-xl border bg-white px-3 py-2.5 text-sm"
          >
            <option>All</option>

            {modules.map((module) => (
              <option key={module}>{module}</option>
            ))}
          </select>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-3">Permission</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Module</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {filtered.map((permission) => (
                <tr key={permission.code}>
                  <td className="px-4 py-3 text-sm font-medium">
                    {permission.name}
                  </td>

                  <td className="px-4 py-3 text-xs">
                    {permission.code}
                  </td>

                  <td className="px-4 py-3 text-sm">
                    {permission.module || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Role Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={create}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Create Role
              </h3>

              <button
                type="button"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-sm">
                Role name
              </label>

              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm">
                Unique code
              </label>

              <input
                required
                maxLength={50}
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value })
                }
                placeholder="catalog_manager"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm">
                Description
              </label>

              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_active: e.target.checked,
                  })
                }
              />
              Active
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl border px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                disabled={saving}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
              >
                {saving ? "Creating..." : "Create Role"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}