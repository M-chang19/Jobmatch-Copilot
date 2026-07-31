const STORAGE_KEY = 'jmc_resume_builder';

const BLANK_RESUME = {
    contact: { name: '', email: '', phone: '', location: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
};

export function getResume() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? { ...BLANK_RESUME, ...JSON.parse(raw) } : { ...BLANK_RESUME };
    } catch {
        return { ...BLANK_RESUME };
    }
}

export function saveResume(resume) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
    } catch {
    }
}

export function newId() {
    return 'r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}