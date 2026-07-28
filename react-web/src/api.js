const API_URL = 'http://localhost:5000/api';

export const api = {
    // Auth
    signup: async (email, password, name) => {
        const res = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name })
        });
        return res.json();
    },

    login: async (email, password) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        return res.json();
    },

    // Jobs
    getJobs: async () => {
        const res = await fetch(`${API_URL}/jobs`);
        return res.json();
    },

    getJob: async (id) => {
        const res = await fetch(`${API_URL}/jobs/${id}`);
        return res.json();
    }
};
