const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";
const ACCESS_TOKEN_KEY = "styla_access_token";
const REFRESH_TOKEN_KEY = "styla_refresh_token";

function getErrorMessage(data) {
  if (typeof data === "string") return data;
  if (Array.isArray(data)) return data.map(getErrorMessage).join(" ");
  if (data && typeof data === "object") {
    if (typeof data.detail === "string") return data.detail;
    if (typeof data.message === "string") return data.message;
    return Object.values(data).flatMap((value) =>
      Array.isArray(value) ? value.map(getErrorMessage) : [getErrorMessage(value)]
    ).join(" ");
  }
  return "The request could not be completed.";
}

function saveTokens(tokens) {
  if (!tokens?.access || !tokens?.refresh) {
    throw new Error("The authentication response did not contain both tokens.");
  }
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
}

function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem("styla_logged_in");
  localStorage.removeItem("styla_user");
}

async function send(path, options = {}, accessToken) {
  const headers = new Headers(options.headers || {});
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const response = await fetch(
    `${API_BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`,
    {
      ...options,
      headers,
      body:
        options.body === undefined
          ? undefined
          : JSON.stringify(options.body),
    }
  );
  const data =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(getErrorMessage(data));
    error.status = response.status;
    throw error;
  }
  return data;
}

async function refreshAccessToken() {
  const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refresh) return null;

  try {
    const tokens = await send("accounts/token/refresh/", {
      method: "POST",
      body: { refresh },
    });
    if (tokens?.access) {
      localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access);
      if (tokens.refresh) localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
      return tokens.access;
    }
  } catch (error) {
    clearSession();
    throw error;
  }

  clearSession();
  throw new Error("The token refresh response did not contain an access token.");
}

export async function apiRequest(path, options = {}) {
  const authenticated = options.authenticated === true;
  const requestOptions = { ...options };
  delete requestOptions.authenticated;

  const accessToken = authenticated
    ? localStorage.getItem(ACCESS_TOKEN_KEY)
    : null;
  try {
    return await send(path, requestOptions, accessToken);
  } catch (error) {
    if (!authenticated || error.status !== 401) throw error;

    const refreshedToken = await refreshAccessToken();
    if (!refreshedToken) {
      clearSession();
      throw error;
    }
    return send(path, requestOptions, refreshedToken);
  }
}

export function saveAuthSession(session) {
  saveTokens(session);
  localStorage.setItem("styla_logged_in", "true");
  if (session.user) {
    localStorage.setItem("styla_user", JSON.stringify(session.user));
  }
}

export async function logout() {
  const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (refresh) {
    await apiRequest("accounts/logout/", {
      method: "POST",
      authenticated: true,
      body: { refresh },
    });
  }
  clearSession();
}
