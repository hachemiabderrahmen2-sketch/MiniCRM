
const API = import.meta.env.PROD
  ? "https://minicrm-api-soh9.onrender.com"
  : "http://127.0.0.1:8000";

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `Request failed: ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  dashboard: () => request("/api/dashboard"),

  list: (resource: string) => request(`/api/${resource}`),

  create: (resource: string, data: unknown) =>
    request(`/api/${resource}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (resource: string, id: number, data: unknown) =>
    request(`/api/${resource}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  remove: (resource: string, id: number) =>
    request(`/api/${resource}/${id}`, {
      method: "DELETE",
    }),
};
