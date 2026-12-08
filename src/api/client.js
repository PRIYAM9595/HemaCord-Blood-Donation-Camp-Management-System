import { authStore } from "../portal/authStore";

const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const session = authStore.get();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      ...options.headers,
    },
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      payload?.error?.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return payload?.data;
}
