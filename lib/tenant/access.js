const MULTI_VENDOR_PATHS = ["/admin/vendors", "/admin/commissions", "/admin/payouts", "/seller"];

// With no context API configured, nothing is hidden. The backend still enforces access.
export function allows(access, { permission, mode } = {}) {
  if (access.status === "unconfigured") return true;
  if (access.status !== "ready") return false;
  if (permission && !access.permissions.includes(permission)) return false;
  return !mode || access.mode === mode;
}

export function filterNav(items, access) {
  const isMultiOnly = (href = "") =>
    MULTI_VENDOR_PATHS.some((p) => href === p || href.startsWith(`${p}/`));

  return items
    .filter((item) => !isMultiOnly(item.href) || access.status === "unconfigured" || access.mode === "multi")
    .filter((item) => !item.permission || allows(access, item))
    .map((item) => (item.children ? { ...item, children: filterNav(item.children, access) } : item));
}
