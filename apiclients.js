// Minimal fetch wrapper for talking to your Express backend.
//
// ⚠️ ADJUST THIS: change TOKEN_KEY and API_BASE to match how your
// AuthContext actually stores the JWT and where your backend runs.
// Common patterns:
//   - token stored as localStorage.getItem('token')
//   - Vite dev proxy so API_BASE can just be '' (same-origin '/api/...')

const TOKEN_KEY = 'token'; // <-- change if your AuthContext uses a different key
const API_BASE = ''; // <-- e.g. 'http://localhost:5000' if not proxied through Vite

function getToken() {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

async function request(path, options = {}) {
    const token = getToken();
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
    });

    // Some DELETE endpoints may return 204 with no body
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
        const message = (data && data.message) || `Request failed (${res.status})`;
        throw new Error(message);
    }
    return data;
}

export const api = {
    get: (path) => request(path, { method: 'GET' }),
    post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
    patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (path) => request(path, { method: 'DELETE' }),
};