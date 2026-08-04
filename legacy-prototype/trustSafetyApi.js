import { api } from './apiClient.js';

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
