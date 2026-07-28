// react-web/src/jobAlertsStore.js
const STORAGE_KEY = 'jmc_job_alerts';

function readAll() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function writeAll(items) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
        // ignore
    }
}

export async function getJobAlerts() {
    return readAll();
}

export async function saveJobAlert({ query, level, label }) {
    const alerts = readAll();
    const entry = {
        id: Date.now(),
        query: query || '',
        level: level || 'All levels',
        label,
        createdAt: new Date().toISOString(),
    };
    writeAll([entry, ...alerts]);
    return entry;
}

export async function removeJobAlert(id) {
    writeAll(readAll().filter((a) => a.id !== id));
}