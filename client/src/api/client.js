const BASE = import.meta.env.VITE_API_URL || '/api';

// Every request goes through here, so cookies and errors are handled once
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    credentials: 'include', // send the login cookie
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error('Cannot reach the server. Check that the API is running.');
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = json.errors?.map((e) => e.message).join('. ');
    const error = new Error(details || json.message || 'Request failed');
    error.status = res.status;
    throw error;
  }
  return json;
}