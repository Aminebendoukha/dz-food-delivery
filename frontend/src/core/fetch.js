import axios from "axios";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000");

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Unified fetch helper for non-axios calls
export async function apiFetch(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`; // endpoint should start with /
  const headers = options.headers || {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Unknown error" }));
    throw error;
  }
  return res.json();
}

export default api;