// API client: Node backend when running, localStorage fallback otherwise.
const BASE = import.meta.env.VITE_API_URL || '';
export const apiUrl = p => BASE + p;
export async function api(path, opts = {}) {
  const password = sessionStorage.getItem('tvishas_admin_password') || '';
  const token = localStorage.getItem('tvishas_token') || '';
  const r = await fetch(apiUrl(path), {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(password ? { 'x-admin-password': password } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(opts.headers || {}) },
  });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
  return r.json();
}
export const apiAvailable = async () => { try { return (await api('/api/health')).ok; } catch { return false; } };
