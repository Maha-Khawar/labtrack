const KEY = 'labtrack-session';

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}
export const saveSession = (session) => localStorage.setItem(KEY, JSON.stringify(session));
export const clearSession = () => localStorage.removeItem(KEY);

// Every call to the backend goes through here
export async function api(path, { method = 'GET', body } = {}) {
  const session = getSession();
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);

  if (response.status === 401 && session) {
    clearSession();
    window.location.assign('/login');
  }
  if (!response.ok) throw new Error(data?.error || 'The server is not responding');
  return data;
}
