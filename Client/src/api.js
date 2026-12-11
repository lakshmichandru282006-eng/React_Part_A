export const API_BASE = "/api";
export function getToken(){ return localStorage.getItem("token"); }
export function getStoredUser(){ try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; } }
export function authHeaders(){ return { "Content-Type":"application/json", Authorization:`Bearer ${getToken()}` }; }
export function logout(){ localStorage.removeItem("token"); localStorage.removeItem("user"); }
export async function apiRequest(path, options={}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  const raw = await response.text();
  let data = {};
  if (raw) { try { data = JSON.parse(raw); } catch { throw new Error(`Server returned an unreadable response (${response.status}). Check that the backend is running.`); } }
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
