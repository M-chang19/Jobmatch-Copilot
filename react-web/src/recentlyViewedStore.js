// "Recently viewed" is low-stakes, per-browser data — localStorage is fine
// here (unlike applications/notifications, this doesn't need to sync across
// devices or survive a cleared browser).

const STORAGE_KEY = 'jmc_recently_viewed';
const MAX_ITEMS = 6;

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
        // ignore write failures
    }
}

export function getRecentlyViewed() {
    return readAll();
}

export function addRecentlyViewed(job) {
    if (!job) return;
    const existing = readAll().filter((j) => String(j.id) !== String(job.id));
    const entry = {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        viewedAt: new Date().toISOString(),
    };
    const next = [entry, ...existing].slice(0, MAX_ITEMS);
    writeAll(next);
}