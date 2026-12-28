
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

  
const ACCESS_TOKEN_KEY = "styla_access_token";
const REFRESH_TOKEN_KEY = "styla_refresh_token";

function getErrorMessage(data) {
  if (typeof data === "string") return data;

  if (Array.isArray(data)) {
    return data.map(getErrorMessage).join(" ");
  }

  if (data && typeof data === "object") {
    if (typeof data.detail === "string") return data.detail;
    if (typeof data.message === "string") return data.message;

    return Object.values(data)
      .flatMap((value) =>
        Array.isArray(value)
          ? value.map(getErrorMessage)
          : [getErrorMessage(value)]
      )
      .join(" ");
  }

  return "The request could not be completed.";
}

function saveTokens(tokens) {
  if (!tokens?.access || !tokens?.refresh) {
    throw new Error("Authentication tokens are missing.");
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
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (options.body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(
    `${API_BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`,
    {
      ...options,
      headers,
      body:
        options.body === undefined
          ? undefined
          : isFormData
            ? options.body
            : JSON.stringify(options.body),
    }
  );

  const responseText =
    response.status === 204 ? "" : await response.text();

  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const error = new Error(getErrorMessage(data));
    error.status = response.status;
    error.data = data;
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

      if (tokens.refresh) {
        localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh);
      }

      return tokens.access;
    }

    throw new Error("Access token missing in refresh response.");
  } catch (error) {
    clearSession();
    throw error;
  }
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
    if (!authenticated || error.status !== 401) {
      throw error;
    }

    const refreshedToken = await refreshAccessToken();

    if (!refreshedToken) {
      clearSession();
      throw error;
    }

    return send(path, requestOptions, refreshedToken);
  }
}

// Use this helper for product image uploads.
export async function apiUpload(path, formData, method = "POST") {
  return apiRequest(path, {
    method,
    body: formData,
    authenticated: true,
  });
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

  try {
    if (refresh) {
      await apiRequest("accounts/logout/", {
        method: "POST",
        authenticated: true,
        body: { refresh },
      });
    }
  } finally {
    clearSession();
  }
}
