// Application-tracking store — now backed by your real /api/applications
// routes instead of localStorage. All functions are async now, so callers
// need `await` (they've been updated in App.jsx and Dashboard.jsx already).

import { api } from '../apiClient.js';

export const APPLICATION_STATUSES = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

export async function getApplications() {
    try {
        return await api.get('/api/applications');
    } catch (err) {
        console.error('Failed to load applications:', err.message);
        return [];
    }
}

export async function hasApplied(jobId) {
    const applications = await getApplications();
    return applications.some((a) => String(a.jobId) === String(jobId));
}

export async function addApplication(job) {
    return api.post('/api/applications', {
        jobId: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
    });
}

export async function updateApplicationStatus(appId, status) {
    return api.patch(`/api/applications/${appId}`, { status });
}

export async function removeApplication(appId) {
    return api.delete(`/api/applications/${appId}`);
}