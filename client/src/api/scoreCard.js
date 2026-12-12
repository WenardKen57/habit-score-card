import { api } from "./http.js";

export function updateIdentity(identity) {
  return api("/api/me/identity", {
    method: "PUT",
    body: JSON.stringify({ identity }),
  });
}

export function listHabits() {
  return api("/api/habits");
}

export function createHabit(name) {
  return api("/api/habits", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function updateHabit(id, changes) {
  return api(`/api/habits/${id}`, {
    method: "PUT",
    body: JSON.stringify(changes),
  });
}

export function deleteHabit(id) {
  return api(`/api/habits/${id}`, { method: "DELETE" });
}
