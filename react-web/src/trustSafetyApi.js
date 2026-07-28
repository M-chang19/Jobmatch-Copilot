import { api } from './apiClient.js';

export async function getCompanyVerification(companyName) {
    try {
        return await api.get('/api/companies/' + encodeURIComponent(companyName) + '/verification');
    } catch (err) {
        console.error('Failed to load verification status:', err.message);
        return null;
    }
}

export async function getCompanyReviews(companyName) {
    try {
        return await api.get('/api/companies/' + encodeURIComponent(companyName) + '/reviews');
    } catch (err) {
        console.error('Failed to load reviews:', err.message);
        return [];
    }
}

export async function submitCompanyReview(companyName, opts) {
    var rating = opts.rating;
    var text = opts.text;
    return api.post('/api/companies/' + encodeURIComponent(companyName) + '/reviews', { rating: rating, text: text });
}

export async function reportListing(jobId, opts) {
    var reason = opts.reason;
    var details = opts.details;
    return api.post('/api/jobs/' + jobId + '/report', { reason: reason, details: details });
}