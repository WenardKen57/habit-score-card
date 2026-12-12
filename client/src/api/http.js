export async function api(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Request failed");
    error.status = response.status;
    error.details = data.details;
    throw error;
  }
  return data;
}

export function errorText(error) {
  if (!error?.status) return "The API is not reachable.";
  if (Array.isArray(error.details) && error.details.length > 0) {
    return error.details.map((item) => item.message).join(" ");
  }
  return error.message || "Request failed";
}
