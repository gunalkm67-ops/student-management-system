const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

// Turn FastAPI error payloads (string or validation list) into a readable message.
function extractMessage(data, fallback) {
  if (!data || !data.detail) return fallback;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`)
      .join("; ");
  }
  return fallback;
}

async function request(path, { method = "GET", body, adminKey } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (adminKey) headers["X-Admin-Key"] = adminKey;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    const err = new Error(extractMessage(data, `Request failed (${res.status})`));
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  list: (search = "") =>
    request(`/api/students${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  get: (id) => request(`/api/students/${id}`),
  create: (student) => request("/api/students", { method: "POST", body: student }),
  update: (id, student, adminKey) =>
    request(`/api/students/${id}`, { method: "PUT", body: student, adminKey }),
  remove: (id, adminKey) =>
    request(`/api/students/${id}`, { method: "DELETE", adminKey }),
  verifyAdmin: (adminKey) =>
    request("/api/admin/verify", { method: "POST", adminKey }),
};
