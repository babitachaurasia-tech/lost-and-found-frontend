/* ==========================================================================
   API HELPER
   Single source of truth for talking to the Spring Boot backend.
   Every page's JS should call functions from here, not write raw fetch()
   calls directly — same principle as not duplicating logic across services.
   ========================================================================== */

const API_BASE_URL = "https://lost-and-found-portal-utmr.onrender.com";

/**
 * Reads the stored JWT, if any.
 */
function getToken() {
  return localStorage.getItem("authToken");
}

/**
 * Stores the JWT + basic user info after a successful login/register.
 */
function saveAuth(authResponse) {
  localStorage.setItem("authToken", authResponse.token);
  localStorage.setItem("authUser", JSON.stringify({
    name: authResponse.name,
    email: authResponse.email,
    role: authResponse.role
  }));
}

/**
 * Clears stored auth — used for logout.
 */
function clearAuth() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
}

/**
 * Returns the logged-in user's basic info, or null if not logged in.
 */
function getCurrentUser() {
  const raw = localStorage.getItem("authUser");
  return raw ? JSON.parse(raw) : null;
}

function isLoggedIn() {
  return !!getToken();
}

/**
 * Core request function. Every other API function below calls this.
 *
 * - Automatically attaches the JWT (if present) as a Bearer token.
 * - Automatically sets Content-Type for JSON bodies.
 * - Parses the JSON response.
 * - Throws a real JS Error with the backend's message on failure,
 *   so calling code can catch() it and show something useful.
 */
async function apiRequest(path, { method = "GET", body = null, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth && getToken()) {
    headers["Authorization"] = `Bearer ${getToken()}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  // 204 No Content (e.g. DELETE) has no body to parse
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = (data && data.message) ? data.message : "Something went wrong. Please try again.";
    const error = new Error(message);
    error.status = response.status;
    error.fieldErrors = data ? data.fieldErrors : null;
    throw error;
  }

  return data;
}

/* ---- Auth endpoints ---- */
const AuthAPI = {
  register(payload) {
    return apiRequest("/api/auth/register", { method: "POST", body: payload, auth: false });
  },
  login(payload) {
    return apiRequest("/api/auth/login", { method: "POST", body: payload, auth: false });
  }
};

/* ---- Item endpoints ---- */
const ItemsAPI = {
  getById(itemId) {
    return apiRequest(`/api/items/${itemId}`);
  },
  browse({ type, category, page = 0, size = 9 }) {
    const params = new URLSearchParams({ type, page, size });
    if (category) params.set("category", category);
    return apiRequest(`/api/items?${params.toString()}`);
  },
  search({ type, category, keyword, page = 0, size = 9 }) {
    const params = new URLSearchParams({ type, keyword, page, size });
    if (category) params.set("category", category);
    return apiRequest(`/api/items/search?${params.toString()}`);
  },
  getMyListings({ page = 0, size = 9 } = {}) {
    return apiRequest(`/api/items/my-listings?page=${page}&size=${size}`);
  },
  create(payload) {
    return apiRequest("/api/items", { method: "POST", body: payload });
  },
  updateStatus(itemId, status) {
    return apiRequest(`/api/items/${itemId}/status?status=${status}`, { method: "PATCH" });
  },
  uploadImage(itemId, file) {
    const headers = {};
    if (getToken()) headers["Authorization"] = `Bearer ${getToken()}`;
    const formData = new FormData();
    formData.append("file", file);
    return fetch(`${API_BASE_URL}/api/items/${itemId}/image`, {
      method: "POST",
      headers,
      body: formData
    }).then(async (res) => {
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const err = new Error(data?.message || "Image upload failed");
        throw err;
      }
      return data;
    });
  }
};
