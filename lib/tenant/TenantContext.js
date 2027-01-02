"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api";
import { CONTEXT_ENDPOINT, toAccess } from "./adapter";

const initial = {
  status: CONTEXT_ENDPOINT ? "loading" : "unconfigured",
  tenant: null,
  workspaces: [],
  permissions: [],
  mode: null,
};

const TenantContext = createContext({ ...initial, switchWorkspace: () => {} });
export const useTenant = () => useContext(TenantContext);

export function TenantProvider({ children }) {
  const [state, setState] = useState(initial);

  useEffect(() => {
    if (!CONTEXT_ENDPOINT) return;
    apiRequest(CONTEXT_ENDPOINT)
      .then((data) => setState({ ...initial, ...toAccess(data), status: "ready" }))
      .catch(() => setState({ ...initial, status: "error" }));
  }, []);

  const switchWorkspace = (id) => {
    localStorage.setItem("workspace_id", id);
    window.location.reload(); // drops data cached for the previous tenant
  };

  return (
    <TenantContext.Provider value={{ ...state, switchWorkspace }}>
      {children}
    </TenantContext.Provider>
  );
}
