const API_BASE = 'http://localhost:5000';

async function request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || `HTTP ${res.status}`);
    }

    return res.json().catch(() => ({}));
}

export const api = {
    get: (endpoint) => request(endpoint, { method: 'GET' }),
    post: (endpoint, body) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
    put: (endpoint, body) => request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
    patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
};

export async function getCompanyVerification(companyName) {
    try {
        return await api.get(`/api/companies/${encodeURIComponent(companyName)}/verification`);
    } catch (err) {
        console.error('Failed to load verification status:', err.message);
        return null;
    }
}

export async function getCompanyReviews(companyName) {
    try {
        return await api.get(`/api/companies/${encodeURIComponent(companyName)}/reviews`);
    } catch (err) {
        console.error('Failed to load reviews:', err.message);
        return [];
    }
}

export async function submitCompanyReview(companyName, { rating, text }) {
    return api.post(`/api/companies/${encodeURIComponent(companyName)}/reviews`, { rating, text });
}

export async function reportListing(jobId, { reason, details }) {
    return api.post(`/api/jobs/${jobId}/report`, { reason, details });
}