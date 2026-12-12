import { api } from "./http.js";

export function registerAccount(body) {
  return api("/api/auth/register", { method: "POST", body: JSON.stringify(body) });
}

export function loginAccount(body) {
  return api("/api/auth/login", { method: "POST", body: JSON.stringify(body) });
}

export function logoutAccount() {
  return api("/api/auth/logout", { method: "POST" });
}

export function fetchMe() {
  return api("/api/me");
}
