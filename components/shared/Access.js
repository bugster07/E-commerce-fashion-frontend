"use client";

import { useTenant } from "../../lib/tenant/TenantContext";
import { allows } from "../../lib/tenant/access";

export function Guard({ permission, mode, children, fallback }) {
  const access = useTenant();
  if (access.status === "loading") return <p className="p-6 text-sm text-gray-500">Loading...</p>;
  if (allows(access, { permission, mode })) return children;
  return fallback ?? (
    <p role="alert" className="p-6 text-sm text-gray-600 dark:text-gray-300">
      You do not have access to this section.
    </p>
  );
}

export function Brand({ fallback, textOnly }) {
  const { tenant } = useTenant();
  if (tenant?.logo && !textOnly) return <img src={tenant.logo} alt={tenant.name} className="h-8 w-auto" />;
  return tenant?.name ? <span style={{ color: tenant.color }}>{tenant.name}</span> : fallback;
}

export function WorkspaceSwitcher() {
  const { workspaces, tenant, switchWorkspace } = useTenant();
  if (workspaces.length < 2) return null;
  return (
    <select aria-label="Workspace" value={tenant?.id} onChange={(e) => switchWorkspace(e.target.value)} className="rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm dark:border-gray-700">
      {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
    </select>
  );
}
