
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Shield,
  Users,
  LockKeyhole,
  Search,
  Save,
  Check,
  X,
  Package,
  ShoppingCart,
  Warehouse,
  Store,
  Settings,
  UserCog,
  LayoutDashboard,
} from "lucide-react";

const roleData = [
  {
    id: "1",
    name: "Super Admin",
    description: "Full access to all platform modules and configurations.",
    status: "Active",
    users: 2,
    system: true,
    permissionKeys: [
      "dashboard.view",
      "orders.view",
      "orders.manage",
      "products.view",
      "products.manage",
      "categories.manage",
      "inventory.view",
      "inventory.manage",
      "tenants.view",
      "tenants.manage",
      "staff.manage",
      "roles.manage",
      "permissions.manage",
      "settings.manage",
    ],
  },
  {
    id: "2",
    name: "Admin",
    description: "Manage platform operations, products and orders.",
    status: "Active",
    users: 5,
    system: true,
    permissionKeys: [
      "dashboard.view",
      "orders.view",
      "orders.manage",
      "products.view",
      "products.manage",
      "categories.manage",
      "inventory.view",
      "inventory.manage",
      "tenants.view",
      "staff.manage",
    ],
  },
  {
    id: "3",
    name: "Store Manager",
    description: "Manage store operations, inventory and orders.",
    status: "Active",
    users: 8,
    system: false,
    permissionKeys: [
      "dashboard.view",
      "orders.view",
      "orders.manage",
      "products.view",
      "inventory.view",
      "inventory.manage",
      "tenants.view",
    ],
  },
  {
    id: "4",
    name: "Product Manager",
    description: "Manage products, categories and product inventory.",
    status: "Active",
    users: 4,
    system: false,
    permissionKeys: [
      "dashboard.view",
      "products.view",
      "products.manage",
      "categories.manage",
      "inventory.view",
    ],
  },
  {
    id: "5",
    name: "Order Manager",
    description: "View and process customer orders.",
    status: "Active",
    users: 3,
    system: false,
    permissionKeys: [
      "dashboard.view",
      "orders.view",
      "orders.manage",
      "products.view",
    ],
  },
  {
    id: "6",
    name: "Support Staff",
    description: "Handle customer queries and support operations.",
    status: "Inactive",
    users: 6,
    system: false,
    permissionKeys: [
      "dashboard.view",
      "orders.view",
      "products.view",
    ],
  },
];

const permissionGroups = [
  {
    module: "Dashboard",
    icon: LayoutDashboard,
    permissions: [
      { key: "dashboard.view", name: "View Dashboard", description: "Access dashboard statistics and overview." },
    ],
  },
  {
    module: "Orders",
    icon: ShoppingCart,
    permissions: [
      { key: "orders.view", name: "View Orders", description: "View customer orders and order information." },
      { key: "orders.manage", name: "Manage Orders", description: "Process and update order statuses." },
    ],
  },
  {
    module: "Catalog",
    icon: Package,
    permissions: [
      { key: "products.view", name: "View Products", description: "Access the product catalogue." },
      { key: "products.manage", name: "Manage Products", description: "Create, edit and delete products." },
      { key: "categories.manage", name: "Manage Categories", description: "Create and manage product categories." },
    ],
  },
  {
    module: "Inventory",
    icon: Warehouse,
    permissions: [
      { key: "inventory.view", name: "View Inventory", description: "View inventory and stock levels." },
      { key: "inventory.manage", name: "Manage Inventory", description: "Adjust and manage product stock." },
    ],
  },
  {
    module: "Tenants",
    icon: Store,
    permissions: [
      { key: "tenants.view", name: "View Tenants", description: "View registered tenant accounts." },
      { key: "tenants.manage", name: "Manage Tenants", description: "Manage tenant accounts and settings." },
    ],
  },
  {
    module: "Staff",
    icon: Users,
    permissions: [
      { key: "staff.manage", name: "Manage Staff", description: "Create and manage staff accounts." },
    ],
  },
  {
    module: "Access Control",
    icon: LockKeyhole,
    permissions: [
      { key: "roles.manage", name: "Manage Roles", description: "Create and manage system roles." },
      { key: "permissions.manage", name: "Manage Permissions", description: "Manage platform permissions." },
    ],
  },
  {
    module: "Settings",
    icon: Settings,
    permissions: [
      { key: "settings.manage", name: "Manage Settings", description: "Manage platform configuration." },
    ],
  },
];

export default function RoleDetailsPage() {
  const params = useParams();
  const roleId = String(params?.id || "");

  const originalRole =
    roleData.find((role) => role.id === roleId) || roleData[0];

  const [role, setRole] = useState({ ...originalRole });
  const [selectedPermissions, setSelectedPermissions] = useState([
    ...originalRole.permissionKeys,
  ]);
  const [search, setSearch] = useState("");
  const [activeModule, setActiveModule] = useState("All");
  const [isEditing, setIsEditing] = useState(false);

  const allPermissions = permissionGroups.flatMap(
    (group) => group.permissions
  );

  const filteredGroups = useMemo(() => {
    return permissionGroups
      .filter(
        (group) =>
          activeModule === "All" || group.module === activeModule
      )
      .map((group) => ({
        ...group,
        permissions: group.permissions.filter((permission) => {
          const matchesSearch =
            `${permission.name} ${permission.description} ${permission.key}`
              .toLowerCase()
              .includes(search.toLowerCase());

          return matchesSearch;
        }),
      }))
      .filter((group) => group.permissions.length > 0);
  }, [activeModule, search]);

  const togglePermission = (key) => {
    if (role.system && role.name === "Super Admin") return;

    setSelectedPermissions((prev) =>
      prev.includes(key)
        ? prev.filter((permission) => permission !== key)
        : [...prev, key]
    );
  };

  const toggleModule = (group) => {
    if (role.system && role.name === "Super Admin") return;

    const keys = group.permissions.map((permission) => permission.key);
    const allSelected = keys.every((key) =>
      selectedPermissions.includes(key)
    );

    setSelectedPermissions((prev) =>
      allSelected
        ? prev.filter((key) => !keys.includes(key))
        : [...new Set([...prev, ...keys])]
    );
  };

  const handleSave = () => {
    setRole((prev) => ({
      ...prev,
      permissionKeys: selectedPermissions,
    }));

    setIsEditing(false);
    alert("Role permissions updated in preview mode.");
  };

  const handleReset = () => {
    setSelectedPermissions([...originalRole.permissionKeys]);
    setRole({ ...originalRole });
    setIsEditing(false);
  };

  const selectedCount = selectedPermissions.length;
  const totalCount = allPermissions.length;

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <Link
          href="/admin/roles"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Roles
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Role Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Review role information and configure its permissions.
            </p>
          </div>

          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              disabled={role.system && role.name === "Super Admin"}
              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Edit Permissions
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleReset}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Save size={16} />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preview Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">Preview Mode</p>
        <p className="mt-1 text-xs text-amber-700">
          Permission assignments are temporary frontend state. Actual access
          enforcement and persistence require backend authorization.
        </p>
      </div>

      {!roleData.some((item) => item.id === roleId) && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No sample role exists for ID {roleId}. Showing the Super Admin
          sample record instead.
        </div>
      )}

      {/* Role Information */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Shield size={32} />
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-gray-900">
                {role.name}
              </h2>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                role.system
                  ? "bg-purple-50 text-purple-700"
                  : "bg-blue-50 text-blue-700"
              }`}>
                {role.system ? "System Role" : "Custom Role"}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              {role.description}
            </p>
          </div>

          <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
            role.status === "Active"
              ? "bg-green-50 text-green-700"
              : "bg-gray-100 text-gray-600"
          }`}>
            {role.status}
          </span>
        </div>
      </section>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Assigned Users</p>
            <Users size={21} className="text-blue-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{role.users}</p>
          <p className="mt-1 text-xs text-gray-400">Users with this role</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Assigned Permissions</p>
            <LockKeyhole size={21} className="text-red-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {selectedCount}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Out of {totalCount} available permissions
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Permission Coverage</p>
            <Check size={21} className="text-green-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {totalCount
              ? Math.round((selectedCount / totalCount) * 100)
              : 0}%
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-red-500 transition-all"
              style={{
                width: `${totalCount ? (selectedCount / totalCount) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Permission Assignment */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              Permission Assignment
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Select the permissions this role should have.
            </p>
          </div>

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
        </div>

        {/* Module Filters */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 p-4">
          <button
            onClick={() => setActiveModule("All")}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold ${
              activeModule === "All"
                ? "bg-red-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All Modules
          </button>

          {permissionGroups.map((group) => (
            <button
              key={group.module}
              onClick={() => setActiveModule(group.module)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold ${
                activeModule === group.module
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {group.module}
            </button>
          ))}
        </div>

        {/* Permission Groups */}
        <div className="space-y-5 p-5">
          {filteredGroups.map((group) => {
            const Icon = group.icon;
            const keys = group.permissions.map((item) => item.key);
            const allSelected = keys.every((key) =>
              selectedPermissions.includes(key)
            );

            return (
              <div
                key={group.module}
                className="overflow-hidden rounded-xl border border-gray-100"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-white p-2 text-red-600">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-800">
                        {group.module}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {group.permissions.length} permissions
                      </p>
                    </div>
                  </div>

                  <button
                    disabled={!isEditing}
                    onClick={() => toggleModule(group)}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {allSelected ? "Deselect All" : "Select All"}
                  </button>
                </div>

                <div className="divide-y divide-gray-100">
                  {group.permissions.map((permission) => {
                    const checked = selectedPermissions.includes(
                      permission.key
                    );

                    return (
                      <label
                        key={permission.key}
                        className={`flex items-start gap-3 p-4 transition ${
                          isEditing
                            ? "cursor-pointer hover:bg-red-50/40"
                            : "cursor-default"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!isEditing}
                          onChange={() => togglePermission(permission.key)}
                          className="mt-1 h-4 w-4 accent-red-600"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-800">
                            {permission.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {permission.description}
                          </p>
                          <code className="mt-2 inline-block rounded bg-gray-100 px-2 py-1 text-[11px] text-gray-600">
                            {permission.key}
                          </code>
                        </div>

                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          checked
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {checked ? "Assigned" : "Not Assigned"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredGroups.length === 0 && (
            <div className="py-12 text-center">
              <LockKeyhole size={32} className="mx-auto text-gray-300" />
              <p className="mt-3 text-sm font-semibold text-gray-700">
                No permissions found
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Try a different search or module.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {isEditing && (
          <div className="flex flex-col justify-between gap-3 border-t border-gray-100 bg-gray-50 p-5 sm:flex-row sm:items-center">
            <p className="text-xs text-gray-500">
              {selectedCount} of {totalCount} permissions selected
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleReset}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Save size={16} />
                Save Permissions
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Protected Role Notice */}
      {role.system && role.name === "Super Admin" && (
        <div className="flex items-start gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4">
          <LockKeyhole size={19} className="mt-0.5 shrink-0 text-purple-600" />
          <div>
            <p className="text-sm font-semibold text-purple-800">
              Protected System Role
            </p>
            <p className="mt-1 text-xs text-purple-700">
              Super Admin has full platform access. Its permissions cannot be
              modified from this preview page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
