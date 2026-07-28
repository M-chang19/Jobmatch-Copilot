import React, { useState } from 'react';
import { Flag, X } from 'lucide-react';

const REASONS = [
    { value: 'fake_job', label: 'This job posting looks fake' },
    { value: 'scam', label: 'This is a scam' },
    { value: 'spam', label: 'Spam' },
    { value: 'inappropriate', label: 'Inappropriate content' },
    { value: 'duplicate', label: 'Duplicate posting' },
    { value: 'other', label: 'Other' },
];

export function ReportButton({ targetType, targetId }) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [details, setDetails] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (!reason) return setError('Please select a reason');
        setSubmitting(true);
        setError('');
        try {
            const res = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetType, targetId, reason, details }),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to submit report');
            }
            setSubmitted(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const close = () => {
        setOpen(false);
        setTimeout(() => {
            setReason(''); setDetails(''); setSubmitted(false); setError('');
        }, 200);
    };

    return (
        <>
            <button onClick={() => setOpen(true)} style={styles.trigger}>
                <Flag size={13} strokeWidth={2} />
                Report
            </button>

            {open && (
                <div style={styles.overlay} onClick={close}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <button style={styles.closeBtn} onClick={close}><X size={18} /></button>

                        {submitted ? (
                            <div style={styles.confirm}>
                                <div style={styles.confirmTitle}>Report submitted</div>
                                <p style={styles.confirmBody}>Thanks — our team will take a look.</p>
                                <button style={styles.doneBtn} onClick={close}>Done</button>
                            </div>
                        ) : (
                            <>
                                <div style={styles.title}>Report this {targetType}</div>
                                <div style={styles.reasonList}>
                                    {REASONS.map((r) => (
                                        <label key={r.value} style={styles.reasonRow}>
                                            <input
                                                type="radio"
                                                name="report-reason"
                                                value={r.value}
                                                checked={reason === r.value}
                                                onChange={() => setReason(r.value)}
                                            />
                                            {r.label}
                                        </label>
                                    ))}
                                </div>
                                <textarea
                                    style={styles.textarea}
                                    placeholder="Additional details (optional)"
                                    value={details}
                                    onChange={(e) => setDetails(e.target.value)}
                                    rows={3}
                                    maxLength={1000}
                                />
                                {error && <div style={styles.error}>{error}</div>}
                                <button style={styles.submitBtn} disabled={submitting} onClick={handleSubmit}>
                                    {submitting ? 'Submitting...' : 'Submit report'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

const styles = {
    trigger: {
        display: 'inline-flex', alignItems: 'center', gap: 5,
        background: 'none', border: 'none', color: '#8A948F',
        fontSize: 12.5, cursor: 'pointer', padding: '4px 6px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    overlay: {
        position: 'fixed', inset: 0, background: 'rgba(20,26,24,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    },
    modal: {
        position: 'relative', background: '#fff', borderRadius: 12,
        padding: 24, width: 380, maxWidth: '90vw',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
    },
    closeBtn: {
        position: 'absolute', top: 14, right: 14, background: 'none',
        border: 'none', cursor: 'pointer', color: '#8A948F',
    },
    title: { fontSize: 16, fontWeight: 700, color: '#141A18', marginBottom: 14 },
    reasonList: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 },
    reasonRow: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: '#3E4A46', cursor: 'pointer' },
    textarea: {
        width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #E3E7E4',
        fontSize: 13.5, resize: 'vertical', fontFamily: 'inherit', marginBottom: 10, boxSizing: 'border-box',
    },
    error: { color: '#C0392B', fontSize: 12.5, marginBottom: 8 },
    submitBtn: {
        width: '100%', padding: '10px 16px', borderRadius: 8, border: 'none',
        background: '#C0392B', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14,
    },
    confirm: { textAlign: 'center', padding: '12px 0' },
    confirmTitle: { fontSize: 16, fontWeight: 700, color: '#141A18', marginBottom: 6 },
    confirmBody: { fontSize: 13.5, color: '#5B6B66', marginBottom: 16 },
    doneBtn: {
        padding: '9px 20px', borderRadius: 8, border: 'none',
        background: '#0F6B5C', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14,
    },
};