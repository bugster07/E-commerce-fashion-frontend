
import { isMocked, mockRequest } from "./mock";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

const ACCESS_TOKEN_KEY = "styla_access_token";
const REFRESH_TOKEN_KEY = "styla_refresh_token";
const USER_KEY = "styla_user";
const CART_TOKEN_KEY = "styla_cart_token";

/* =========================
   TOKEN HELPERS
========================= */

function getAccessToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

function getRefreshToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function getCartToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(CART_TOKEN_KEY);
}

/* =========================
   ERROR HANDLING
========================= */

function getErrorMessage(data, fallback) {
  if (typeof data === "string") return data.trim().startsWith("<") ? fallback : data;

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

  return fallback;
}

async function parseResponse(response) {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/* =========================
   TOKEN REFRESH
========================= */

let refreshPromise = null;

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function doRefresh() {
  const refresh = getRefreshToken();

  if (!refresh) return null;

  const response = await fetch(
    `${API_BASE_URL}/accounts/token/refresh/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh }),
    }
  );

  const data = await parseResponse(response);

  if (!response.ok || !data?.access) {
    if (response.status === 400 || response.status === 401) {
      logout();
    }

    return null;
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, data.access);

  if (data.refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);
  }

  return data.access;
}

/* =========================
   MAIN API REQUEST
========================= */

async function request(path, options = {}, retry = true) {
  const {
    method = "GET",
    body,
    authenticated = true,
    headers: customHeaders = {},
  } = options;

  const normalizedPath = String(path).replace(/^\/+/, "");

  const headers = { ...customHeaders };

  // Header name comes from the backend contract; unset means no tenant header.
  const tenantHeader = process.env.NEXT_PUBLIC_TENANT_HEADER;
  if (tenantHeader && typeof window !== "undefined") {
    const workspaceId = localStorage.getItem("workspace_id");
    if (workspaceId) headers[tenantHeader] = workspaceId;
  }

  /*
   * Attach guest cart token only to cart API requests.
   * It will not be sent to unrelated API endpoints.
   */

  const isCartRequest = /^cart(?:\/|$)/i.test(normalizedPath);

  if (isCartRequest) {
    const cartToken = getCartToken();

    if (cartToken) {
      headers["X-Cart-Token"] = cartToken;
    }
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (!isFormData && body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (authenticated) {
    const token = getAccessToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(
    `${API_BASE_URL}/${normalizedPath}`,
    {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    }
  );

  /*
   * Save cart token returned by backend.
   * Important for guest cart sessions.
   */

  if (isCartRequest && typeof window !== "undefined") {
    const newCartToken = response.headers.get("X-Cart-Token");

    if (newCartToken) {
      localStorage.setItem(CART_TOKEN_KEY, newCartToken);
    }
  }

  /*
   * Refresh expired access token.
   * Only GET requests are automatically retried.
   */

  if (response.status === 401 && authenticated && retry) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      if (method.toUpperCase() !== "GET") {
        const error = new Error(
          "Your session was renewed. Please try again."
        );

        error.status = 401;
        throw error;
      }

      return request(
        path,
        {
          ...options,
          headers: {
            ...customHeaders,
            Authorization: `Bearer ${newToken}`,
          },
        },
        false
      );
    }
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    const error = new Error(
      getErrorMessage(data, `Request failed (${response.status})`)
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

/* =========================
   EXPORTED API FUNCTIONS
========================= */

export function apiRequest(path, options = {}) {
  if (process.env.NEXT_PUBLIC_DEMO === "true" && isMocked(path)) {
    return mockRequest(path, options);
  }
  return request(path, options);
}

export function apiUpload(path, formData, method = "POST") {
  return request(path, {
    method,
    body: formData,
    authenticated: true,
  });
}

/* =========================
   AUTH SESSION
========================= */

export function saveAuthSession(session) {
  if (typeof window === "undefined" || !session) return;

  const access =
    session.access ||
    session.access_token ||
    session.tokens?.access;

  const refresh =
    session.refresh ||
    session.refresh_token ||
    session.tokens?.refresh;

  if (access) {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
  }

  if (refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }

  const user = session.user || session.profile;

  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  localStorage.setItem("styla_logged_in", "true");
}

/* =========================
   LOGOUT
========================= */

export function logout() {
  if (typeof window === "undefined") return;

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("styla_logged_in");

  // Keep guest cart token so the cart is not lost on logout.
}
