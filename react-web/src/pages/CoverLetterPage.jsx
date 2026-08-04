import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Download } from 'lucide-react';
import SubpageShell from './SubpageShell.jsx';
import { Toast } from './SharedUI.jsx';
import { api } from './SharedUI.jsx';
import { getResume } from '../stores/resumeStore.js';

export default function CoverLetterPage() {
    const [job, setJob] = useState(null);
    const [letter, setLetter] = useState('');
    const [toast, setToast] = useState(null);
    const toastTimer = useRef(null);

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2200);
    }, []);

    useEffect(() => {
        const jobId = new URLSearchParams(window.location.search).get('jobId');
        if (!jobId) return;
        api.getJob(jobId).then(setJob).catch(console.error);
    }, []);

    useEffect(() => {
        const resume = getResume();
        const name = resume.contact.name || '[Your Name]';
        const roleLine = job ? `the ${job.title} position at ${job.company}` : '[Job Title] at [Company]';
        const skillsLine = resume.skills.length ? resume.skills.slice(0, 5).join(', ') : '[your key skills]';
        const draft =
            `Dear Hiring Manager,\n\n` +
            `I'm writing to express my interest in ${roleLine}. ${resume.summary || 'With a background suited to this role, I believe I would be a strong fit for your team.'}\n\n` +
            `My experience includes ${skillsLine}, and I'm excited about the opportunity to bring that to your team` + (job ? ` at ${job.company}` : '') + `.\n\n` +
            `I'd welcome the chance to discuss how my background aligns with what you're looking for. Thank you for your time and consideration.\n\n` +
            `Sincerely,\n${name}`;
        setLetter(draft);
    }, [job]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(letter);
            fireToast('Copied to clipboard');
        } catch {
            fireToast('Could not copy — select the text manually');
        }
    };

    const handleDownload = () => {
        const blob = new Blob([letter], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cover_letter.txt';
        a.click();
        URL.revokeObjectURL(url);
        fireToast('Cover letter downloaded');
    };

    return (
        <SubpageShell eyebrow="Job seeker tools" title="Cover letter generator">
            <div style={{ maxWidth: 680 }}>
                {job && (
                    <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
                        Drafting for <strong style={{ color: 'var(--ink)' }}>{job.title}</strong> at <strong style={{ color: 'var(--ink)' }}>{job.company}</strong>.{' '}
                        <Link to={`/jobs/${job.id}`} style={{ color: 'var(--green)', textDecoration: 'underline' }}>View job</Link>
                    </p>
                )}
                <p style={{ fontSize: 12, color: 'var(--muted-soft)', marginBottom: 12 }}>
                    This draft pulls from your <Link to="/tools/resume-builder" style={{ color: 'var(--green)' }}>Resume builder</Link> data — edit freely below.
                </p>
                <textarea
                    value={letter}
                    onChange={(e) => setLetter(e.target.value)}
                    rows={16}
                    className="field-input focus-ring"
                    style={{ resize: 'vertical', fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, lineHeight: 1.6 }}
                />
                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                    <button onClick={handleCopy} className="btn-cancel focus-ring" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Copy size={13} /> Copy
                    </button>
                    <button onClick={handleDownload} className="btn-save focus-ring" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Download size={13} /> Download as .txt
                    </button>
                </div>
            </div>
            <Toast toast={toast} />
        </SubpageShell>
    );
}
