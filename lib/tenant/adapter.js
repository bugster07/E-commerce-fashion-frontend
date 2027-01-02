// The only file that knows the backend response shape.
// Fill toAccess() once the tenant context API is verified.
export const CONTEXT_ENDPOINT = process.env.NEXT_PUBLIC_CONTEXT_ENDPOINT || "";

export function toAccess(data) {
  return {
    tenant: data.tenant, // { id, name, logo, color }
    workspaces: data.workspaces || [], // [{ id, name }]
    permissions: data.permissions || [], // ["catalog.product.view"]
    mode: data.mode, // "single" | "multi"
  };
}
