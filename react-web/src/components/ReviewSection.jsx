import React, { useState, useEffect } from 'react';
import { Star, BadgeCheck } from 'lucide-react';

export function StarRating({ value = 0, onChange, size = 18, readOnly = false }) {
    const [hover, setHover] = useState(0);
    const stars = [1, 2, 3, 4, 5];

    return (
        <div style={{ display: 'inline-flex', gap: 2 }}>
            {stars.map((n) => {
                const filled = readOnly ? n <= value : n <= (hover || value);
                return (
                    <Star
                        key={n}
                        size={size}
                        strokeWidth={1.75}
                        fill={filled ? '#F5A524' : 'none'}
                        color={filled ? '#F5A524' : '#C7CCC9'}
                        style={{ cursor: readOnly ? 'default' : 'pointer' }}
                        onMouseEnter={() => !readOnly && setHover(n)}
                        onMouseLeave={() => !readOnly && setHover(0)}
                        onClick={() => !readOnly && onChange?.(n)}
                    />
                );
            })}
        </div>
    );
}

export function RatingSummary({ companyId }) {
    const [summary, setSummary] = useState({ average: 0, count: 0, distribution: [0, 0, 0, 0, 0] });

    useEffect(() => {
        let cancelled = false;
        fetch(`/api/companies/${companyId}/rating-summary`)
            .then((res) => res.json())
            .then((data) => !cancelled && setSummary(data))
            .catch(() => { });
        return () => { cancelled = true; };
    }, [companyId]);

    const max = Math.max(...summary.distribution, 1);

    return (
        <div style={styles.summaryWrap}>
            <div style={styles.summaryLeft}>
                <div style={styles.summaryAvg}>{summary.average.toFixed(1)}</div>
                <StarRating value={Math.round(summary.average)} readOnly size={16} />
                <div style={styles.summaryCount}>{summary.count} review{summary.count !== 1 ? 's' : ''}</div>
            </div>
            <div style={styles.summaryBars}>
                {[5, 4, 3, 2, 1].map((star) => {
                    const count = summary.distribution[star - 1] || 0;
                    const pct = (count / max) * 100;
                    return (
                        <div key={star} style={styles.barRow}>
                            <span style={styles.barLabel}>{star}★</span>
                            <div style={styles.barTrack}>
                                <div style={{ ...styles.barFill, width: `${pct}%` }} />
                            </div>
                            <span style={styles.barCount}>{count}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function ReviewForm({ companyId, onSubmitted }) {
    const [rating, setRating] = useState(0);
    const [employmentStatus, setEmploymentStatus] = useState('current');
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [pros, setPros] = useState('');
    const [cons, setCons] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!rating) return setError('Please select a star rating');
        setSubmitting(true);
        setError('');
        try {
            const res = await fetch(`/api/companies/${companyId}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating, employmentStatus, title, body, pros, cons }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to submit review');
            onSubmitted?.(data.review);
            setRating(0); setTitle(''); setBody(''); setPros(''); setCons('');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formRow}>
                <label style={styles.label}>Your rating</label>
                <StarRating value={rating} onChange={setRating} size={24} />
            </div>

            <div style={styles.formRow}>
                <label style={styles.label}>Employment status</label>
                <select
                    value={employmentStatus}
                    onChange={(e) => setEmploymentStatus(e.target.value)}
                    style={styles.select}
                >
                    <option value="current">Current employee</option>
                    <option value="former">Former employee</option>
                    <option value="interviewed">Interviewed only</option>
                </select>
            </div>

            <input
                style={styles.input}
                placeholder="Review title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
            />
            <textarea
                style={styles.textarea}
                placeholder="Share your experience..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={3000}
                rows={4}
            />
            <textarea
                style={styles.textarea}
                placeholder="Pros"
                value={pros}
                onChange={(e) => setPros(e.target.value)}
                maxLength={1000}
                rows={2}
            />
            <textarea
                style={styles.textarea}
                placeholder="Cons"
                value={cons}
                onChange={(e) => setCons(e.target.value)}
                maxLength={1000}
                rows={2}
            />

            {error && <div style={styles.error}>{error}</div>}

            <button type="submit" disabled={submitting} style={styles.submitBtn}>
                {submitting ? 'Submitting...' : 'Submit review'}
            </button>
            <p style={styles.hint}>Reviews are checked before they go live.</p>
        </form>
    );
}

export function ReviewList({ companyId }) {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        fetch(`/api/companies/${companyId}/reviews`)
            .then((res) => res.json())
            .then((data) => !cancelled && setReviews(data.reviews || []))
            .catch(() => { })
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    }, [companyId]);

    if (loading) return <p style={styles.hint}>Loading reviews...</p>;
    if (!reviews.length) return <p style={styles.hint}>No reviews yet. Be the first to share your experience.</p>;

    return (
        <div style={styles.list}>
            {reviews.map((r) => (
                <div key={r._id} style={styles.reviewCard}>
                    <div style={styles.reviewHeader}>
                        <StarRating value={r.rating} readOnly size={14} />
                        {r.isVerifiedApplicant && (
                            <span style={styles.verifiedTag}>
                                <BadgeCheck size={12} /> Verified applicant
                            </span>
                        )}
                    </div>
                    {r.title && <div style={styles.reviewTitle}>{r.title}</div>}
                    {r.body && <p style={styles.reviewBody}>{r.body}</p>}
                    <div style={styles.reviewMeta}>
                        {r.employmentStatus.replace(/^\w/, (c) => c.toUpperCase())} · {new Date(r.createdAt).toLocaleDateString()}
                    </div>
                </div>
            ))}
        </div>
    );
}

const styles = {
    summaryWrap: { display: 'flex', gap: 32, padding: '16px 0', fontFamily: 'system-ui, -apple-system, sans-serif' },
    summaryLeft: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 90 },
    summaryAvg: { fontSize: 32, fontWeight: 700, color: '#141A18' },
    summaryCount: { fontSize: 12.5, color: '#5B6B66' },
    summaryBars: { flex: 1, display: 'flex', flexDirection: 'column', gap: 4, justifyContent: 'center' },
    barRow: { display: 'flex', alignItems: 'center', gap: 8 },
    barLabel: { width: 24, fontSize: 12, color: '#5B6B66' },
    barTrack: { flex: 1, height: 6, background: '#EEF1EF', borderRadius: 4, overflow: 'hidden' },
    barFill: { height: '100%', background: '#F5A524' },
    barCount: { width: 24, fontSize: 12, color: '#5B6B66', textAlign: 'right' },

    form: { display: 'flex', flexDirection: 'column', gap: 10, fontFamily: 'system-ui, -apple-system, sans-serif', maxWidth: 480 },
    formRow: { display: 'flex', flexDirection: 'column', gap: 6 },
    label: { fontSize: 13, fontWeight: 600, color: '#141A18' },
    select: { padding: '8px 10px', borderRadius: 8, border: '1px solid #E3E7E4', fontSize: 14 },
    input: { padding: '8px 10px', borderRadius: 8, border: '1px solid #E3E7E4', fontSize: 14 },
    textarea: { padding: '8px 10px', borderRadius: 8, border: '1px solid #E3E7E4', fontSize: 14, resize: 'vertical', fontFamily: 'inherit' },
    submitBtn: { padding: '10px 16px', borderRadius: 8, border: 'none', background: '#0F6B5C', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 },
    error: { color: '#C0392B', fontSize: 13 },
    hint: { fontSize: 12.5, color: '#5B6B66', fontFamily: 'system-ui, -apple-system, sans-serif' },

    list: { display: 'flex', flexDirection: 'column', gap: 12, fontFamily: 'system-ui, -apple-system, sans-serif' },
    reviewCard: { padding: 14, border: '1px solid #E3E7E4', borderRadius: 10, background: '#fff' },
    reviewHeader: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 },
    verifiedTag: { display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11.5, color: '#0F6B5C', fontWeight: 600 },
    reviewTitle: { fontSize: 14.5, fontWeight: 600, color: '#141A18', marginBottom: 4 },
    reviewBody: { fontSize: 13.5, color: '#3E4A46', lineHeight: 1.5, margin: '0 0 6px' },
    reviewMeta: { fontSize: 12, color: '#8A948F' },
};