import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Sparkles, FileText, Zap, ArrowRight, Mail, Send, X, Briefcase,
    MapPin, DollarSign, CheckCircle2, ShieldCheck, Flag, Star, TrendingUp, ExternalLink
} from 'lucide-react';
import { reportListing, getCompanyReviews, submitCompanyReview } from '../apiClient.js';
import { computeMatch } from '../utils/matchEngine.js';
import { getResourceForSkill } from '../utils/skillResources.js';
import { getResume } from '../stores/resumeStore.js';

const MOCK_JOBS = [
    {
        id: 1, title: 'Senior Product Designer', company: 'Northstar Labs', location: 'Remote', verified: true,
        description: 'Own end-to-end design for our core matching experience, from research through polished UI.',
        level: 'Senior', salary: '$140k–$170k', match: 92,
        requiredSkills: [
            { skill: 'figma', weight: 2 },
            { skill: 'design systems', weight: 2 },
            { skill: 'user research', weight: 2 },
        ],
        niceToHaveSkills: [
            { skill: 'motion design', weight: 1 },
            { skill: 'html/css', weight: 1 },
        ],
        about: 'Northstar Labs builds tools that help hiring teams move faster without losing the human touch. We are a 40-person, fully remote team backed by long-term investors.',
        responsibilities: [
            'Lead end-to-end design for the core job-matching experience',
            'Partner with PM and engineering to scope and ship features',
            'Run and synthesize user research to guide design decisions',
            'Maintain and evolve the design system',
        ],
        requirements: [
            '5+ years of product design experience',
            'Portfolio showing complex, end-to-end product work',
            'Strong collaboration skills with engineering and PM',
            'Experience with design systems',
        ],
    },
    {
        id: 2, title: 'Data Analyst', company: 'Ledgerline', location: 'New York, NY', verified: false,
        description: 'Turn hiring funnel data into recommendations the product and growth teams can act on.',
        level: 'Mid-level', salary: '$95k–$115k', match: 81,
        requiredSkills: [
            { skill: 'sql', weight: 2 },
            { skill: 'excel', weight: 2 },
            { skill: 'data visualization', weight: 2 },
        ],
        niceToHaveSkills: [
            { skill: 'python', weight: 1 },
            { skill: 'pandas', weight: 1 },
        ],
        about: 'Ledgerline helps mid-market companies understand and optimize their hiring funnels with clear, actionable analytics.',
        responsibilities: [
            'Analyze hiring funnel data across customer accounts',
            'Build dashboards and reports for internal and customer use',
            'Partner with product and growth teams on data-driven decisions',
            'Maintain data quality across pipelines',
        ],
        requirements: [
            '2+ years in a data analyst or similar role',
            'Strong SQL skills',
            'Experience with BI tools (Looker, Tableau, or similar)',
            'Comfort presenting findings to non-technical stakeholders',
        ],
    },
    {
        id: 3, title: 'Frontend Developer', company: 'Apex Commerce', location: 'Berlin', verified: true,
        description: 'Build fast, accessible interfaces for a checkout used by millions of shoppers weekly.',
        level: 'Mid-level', salary: '€65k–€80k', match: 78,
        requiredSkills: [
            { skill: 'react', weight: 2 },
            { skill: 'javascript', weight: 2 },
            { skill: 'css', weight: 2 },
        ],
        niceToHaveSkills: [
            { skill: 'typescript', weight: 1 },
            { skill: 'node.js', weight: 1 },
        ],
        about: 'Apex Commerce powers checkout for thousands of online retailers across Europe, processing millions of transactions weekly.',
        responsibilities: [
            'Build and maintain checkout UI components used at scale',
            'Improve performance and accessibility across the funnel',
            'Collaborate with design on a shared component library',
            'Write tests to keep the checkout flow reliable',
        ],
        requirements: [
            '3+ years of frontend development experience',
            'Strong React fundamentals',
            'Experience with accessibility best practices',
            'Comfort working in a fast-paced, high-traffic product',
        ],
    },
];

const features = [
    {
        title: 'Smart Recommendations', category: 'AI-Powered Matching', icon: Sparkles,
        description: 'Our advanced AI algorithm analyzes your profile, skills, and preferences to match you with the most relevant job opportunities.',
        benefits: ['Personalized job matches based on your profile', 'AI analyzes 500+ job listings daily', 'Match confidence scores for each opportunity', 'Real-time updates on new matching roles'],
        howItWorks: 'We use machine learning to understand job requirements and your qualifications, creating a compatibility score for each position.',
        bestFor: 'Job seekers who want personalized recommendations without endless scrolling.'
    },
    {
        title: 'Resume Alignment', category: 'Resume Optimization', icon: FileText,
        description: 'Optimize your resume to match job descriptions and increase your chances of getting noticed by recruiters.',
        benefits: ['ATS-friendly formatting', 'Keyword optimization for each job', 'Readability and structure analysis', 'Suggestions to improve relevance'],
        howItWorks: 'Our system compares your resume against job requirements and suggests improvements to increase compatibility.',
        bestFor: 'Candidates looking to improve their application success rate.'
    },
    {
        title: 'Fast Applications', category: 'Quick Apply', icon: Zap,
        description: 'Apply to multiple jobs in seconds with our one-click application feature, saving time and effort.',
        benefits: ['One-click application submission', 'Pre-filled forms with your profile data', 'Track application status in real-time', 'Bulk apply to multiple positions'],
        howItWorks: 'Your profile information is securely stored and automatically filled in application forms when needed.',
        bestFor: 'Active job seekers who want to maximize applications without repetitive data entry.'
    }
];

const steps = [
    { title: 'Create your profile', text: 'Add your background, skills, and preferred role type.' },
    { title: 'Get AI-matched roles', text: 'Receive tailored recommendations based on your profile.' },
    { title: 'Apply with confidence', text: 'Move from discovery to interview-ready applications faster.' }
];

const pageVariants = {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: 'easeIn' } },
};

const cardVariants = {
    initial: { opacity: 0, y: 14, scale: 0.98 },
    animate: (i) => ({
        opacity: 1, y: 0, scale: 1,
        transition: { duration: 0.32, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] },
    }),
};

const fadeUp = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const stagger = {
    animate: { transition: { staggerChildren: 0.07 } },
};

export const api = {
    getJobs: () => new Promise((resolve) => setTimeout(() => resolve(MOCK_JOBS), 500)),
    getJob: (id) => new Promise((resolve) => setTimeout(() => resolve(MOCK_JOBS.find((j) => String(j.id) === String(id)) || null), 400)),
};

export function MatchDial({ score, size = 56 }) {
    const [animated, setAnimated] = useState(0);
    const radius = (size - 8) / 2;
    const circumference = 2 * Math.PI * radius;

    useEffect(() => {
        const timer = setTimeout(() => setAnimated(score), 150);
        return () => clearTimeout(timer);
    }, [score]);

    const offset = circumference - (animated / 100) * circumference;
    const color = score >= 85 ? 'var(--green)' : score >= 70 ? 'var(--gold)' : 'var(--muted-soft)';

    return (
        <div className="dial" style={{ width: size, height: size }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border-soft)" strokeWidth="4" />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.16,1,0.3,1), stroke 400ms' }}
                />
            </svg>
            <div className="dial-label" style={{ color }}>{score}</div>
        </div>
    );
}

export function VerifiedBadge({ verified }) {
    if (!verified) return null;
    return (
        <span
            title="Verified employer"
            style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                fontSize: 11, fontWeight: 600, color: '#145C4C',
                background: 'var(--green-soft)', padding: '3px 9px', borderRadius: 999,
            }}
        >
            <ShieldCheck size={12} /> Verified
        </span>
    );
}

export function ReportListingModal({ job, onClose }) {
    const [reason, setReason] = useState('');
    const [details, setDetails] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    if (!job) return null;

    const reasons = ['Spam or scam', 'Misleading information', 'Discriminatory content', 'Already filled', 'Other'];

    const handleSubmit = async () => {
        if (!reason) return;
        setSubmitting(true);
        try {
            await reportListing(job.id, { reason, details });
            setSubmitted(true);
        } catch (err) {
            console.error('Report failed:', err);
            setSubmitted(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-row">
                    <h3 className="modal-title font-display">Report this listing</h3>
                    <button onClick={onClose} className="close-btn focus-ring"><X size={16} /></button>
                </div>
                {submitted ? (
                    <>
                        <p className="body-text" style={{ marginBottom: 20 }}>
                            Thanks — we've received your report for <strong>{job.title}</strong> and our trust & safety team will review it.
                        </p>
                        <div className="modal-actions">
                            <button onClick={onClose} className="btn-save focus-ring">Close</button>
                        </div>
                    </>
                ) : (
                    <>
                        <label className="field-label">Reason</label>
                        <select value={reason} onChange={(e) => setReason(e.target.value)} className="field-input focus-ring">
                            <option value="">Select a reason…</option>
                            {reasons.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                        <label className="field-label">Additional details (optional)</label>
                        <textarea
                            value={details}
                            onChange={(e) => setDetails(e.target.value)}
                            rows={3}
                            className="field-input focus-ring"
                            style={{ resize: 'none' }}
                            placeholder="Anything else we should know?"
                        />
                        <div className="modal-actions">
                            <button onClick={onClose} className="btn-cancel focus-ring">Cancel</button>
                            <button onClick={handleSubmit} disabled={!reason || submitting} className="btn-save focus-ring">
                                {submitting ? 'Submitting…' : 'Submit report'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export function StarRating({ value, size = 14 }) {
    return (
        <span style={{ display: 'inline-flex', gap: 2 }}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={size} fill={n <= value ? '#B8862F' : 'none'} color="#B8862F" strokeWidth={1.5} />
            ))}
        </span>
    );
}

export function CompanyReviews({ companyName }) {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [rating, setRating] = useState(5);
    const [text, setText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const data = await getCompanyReviews(companyName);
        setReviews(data);
        setLoading(false);
    }, [companyName]);

    useEffect(() => { load(); }, [load]);

    const avgRating = reviews.length
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : null;

    const handleSubmit = async () => {
        if (!text.trim()) return;
        setSubmitting(true);
        try {
            await submitCompanyReview(companyName, { rating, text });
            setText('');
            setShowForm(false);
            load();
        } catch (err) {
            console.error('Failed to submit review:', err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3 className="font-display" style={{ fontSize: 16, margin: 0 }}>
                    Employer reviews {avgRating && <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 400 }}>({avgRating} avg, {reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>}
                </h3>
                <button onClick={() => setShowForm((s) => !s)} className="btn-cancel focus-ring" style={{ fontSize: 12, padding: '6px 12px' }}>
                    {showForm ? 'Cancel' : 'Write a review'}
                </button>
            </div>

            {showForm && (
                <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, marginBottom: 14, background: '#F5F5F3' }}>
                    <div style={{ marginBottom: 10 }}>
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button
                                key={n}
                                onClick={() => setRating(n)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                                aria-label={`${n} star`}
                            >
                                <Star size={18} fill={n <= rating ? '#B8862F' : 'none'} color="#B8862F" strokeWidth={1.5} />
                            </button>
                        ))}
                    </div>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={3}
                        placeholder="Share your experience with this employer…"
                        className="field-input focus-ring"
                        style={{ resize: 'none', marginBottom: 10 }}
                    />
                    <button onClick={handleSubmit} disabled={!text.trim() || submitting} className="btn-save focus-ring">
                        {submitting ? 'Posting…' : 'Post review'}
                    </button>
                </div>
            )}

            {loading ? (
                <div className="job-skel" style={{ height: 80 }} />
            ) : reviews.length === 0 ? (
                <p className="body-text" style={{ color: 'var(--muted)' }}>No reviews yet — be the first to share your experience.</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {reviews.map((r) => (
                        <div key={r._id} style={{ border: '1px solid var(--border-soft)', borderRadius: 10, padding: 14 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                <StarRating value={r.rating} />
                                <span style={{ fontSize: 11, color: 'var(--muted-soft)' }}>{r.author || 'Anonymous'}</span>
                            </div>
                            <p className="body-text" style={{ margin: 0 }}>{r.text}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const SALARY_BENCHMARKS = {
    'Entry-level': { low: 55000, high: 75000 },
    'Mid-level': { low: 80000, high: 115000 },
    'Senior': { low: 120000, high: 165000 },
    'Lead': { low: 150000, high: 200000 },
};

function formatUSD(n) {
    return '$' + Math.round(n / 1000) + 'k';
}

export function SalaryInsights({ level }) {
    const benchmark = SALARY_BENCHMARKS[level];
    if (!benchmark) return null;
    const mid = (benchmark.low + benchmark.high) / 2;

    return (
        <div className="card" style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <TrendingUp size={15} color="#145C4C" />
                <h3 className="font-display" style={{ fontSize: 14, margin: 0 }}>Salary insights</h3>
            </div>
            <p style={{ fontSize: 11, color: 'var(--muted)', margin: '0 0 10px' }}>
                Typical range for {level} roles (US, self-reported estimates)
            </p>
            <div style={{ position: 'relative', height: 6, borderRadius: 999, background: 'var(--border-soft)', marginBottom: 8 }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 999, background: 'linear-gradient(90deg, var(--green-soft), var(--green))' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)', fontFamily: "'IBM Plex Mono', monospace" }}>
                <span>{formatUSD(benchmark.low)}</span>
                <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{formatUSD(mid)} avg</span>
                <span>{formatUSD(benchmark.high)}</span>
            </div>
        </div>
    );
}

/* ---------- Explainable match breakdown ---------- */
export function MatchBreakdown({ job }) {
    const userSkills = getResume()?.skills || [];
    const result = computeMatch(userSkills, job);
    const allGaps = [...result.criticalGaps, ...result.minorGaps];

    if (userSkills.length === 0) {
        return (
            <div className="card" style={{ marginTop: 16 }}>
                <p className="body-text" style={{ margin: 0, color: 'var(--muted)' }}>
                    Add skills to your resume in the <Link to="/tools/resume-builder" style={{ color: '#145C4C', fontWeight: 500, textDecoration: 'underline' }}>Resume Builder</Link> to see a personalized match breakdown for this role.
                </p>
            </div>
        );
    }

    return (
        <div className="card" style={{ marginTop: 16 }}>
            <p className="body-text" style={{ margin: '0 0 14px', fontWeight: 500 }}>{result.summary}</p>

            {result.strengths.length > 0 && (
                <div style={{ marginBottom: allGaps.length > 0 ? 14 : 0 }}>
                    <p style={{ fontSize: 11, color: 'var(--muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Strengths</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {result.strengths.map((skill) => (
                            <span key={skill} style={{ fontSize: 12, background: 'var(--green-soft)', color: '#145C4C', padding: '4px 10px', borderRadius: 999 }}>
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {allGaps.length > 0 && (
                <div>
                    <p style={{ fontSize: 11, color: 'var(--muted)', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Worth adding</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {allGaps.map((skill) => {
                            const resource = getResourceForSkill(skill);
                            return (
                                <div key={skill} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12, background: '#FBEFDD', borderRadius: 8, padding: '6px 10px' }}>
                                    <span style={{ color: '#8A5A12', fontWeight: 500 }}>{skill}</span>
                                    {resource && (
                                        <a href={resource.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#145C4C', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                            {resource.label} <ExternalLink size={11} />
                                        </a>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export function MockFeatureModal({ feature, onClose }) {
    if (!feature) return null;
    const Icon = feature.icon;

    return (
        <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-box modal-box-lg" onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }} exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.18 } }}>
                <div className="modal-header-row">
                    <div className="feature-modal-head">
                        <span className="feature-icon-badge"><Icon size={18} color="#145C4C" /></span>
                        <div>
                            <p className="eyebrow font-mono" style={{ margin: 0 }}>{feature.category}</p>
                            <h3 className="modal-title font-display" style={{ marginTop: 2 }}>{feature.title}</h3>
                        </div>
                    </div>
                    <button onClick={onClose} className="close-btn focus-ring"><X size={16} /></button>
                </div>
                <p className="body-text" style={{ marginBottom: 20 }}>{feature.description}</p>
                <ul className="benefit-list">
                    {feature.benefits.map((b) => (
                        <li key={b} className="benefit-item">
                            <CheckCircle2 size={14} color="#145C4C" style={{ marginTop: 2, flexShrink: 0 }} />
                            <span>{b}</span>
                        </li>
                    ))}
                </ul>
                <div className="how-box">
                    <p className="eyebrow font-mono" style={{ margin: '0 0 6px' }}>How it works</p>
                    <p className="body-text" style={{ margin: 0 }}>{feature.howItWorks}</p>
                </div>
                <p className="best-for"><strong>Best for:</strong> {feature.bestFor}</p>
            </motion.div>
        </motion.div>
    );
}

export function MockJobModal({ job, onClose, onApply }) {
    if (!job) return null;

    return (
        <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-box modal-box-lg" onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }} exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.18 } }}>
                <div className="modal-header-row">
                    <div className="feature-modal-head">
                        <MatchDial score={job.match} size={52} />
                        <div>
                            <h3 className="modal-title font-display">{job.title}</h3>
                            <p className="job-modal-company">{job.company}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="close-btn focus-ring"><X size={16} /></button>
                </div>
                <div className="job-meta-row font-mono">
                    <span className="job-meta-loc"><MapPin size={12} />{job.location}</span>
                    <span className="job-meta-loc"><Briefcase size={12} />{job.level}</span>
                    <span className="job-meta-loc"><DollarSign size={12} />{job.salary}</span>
                </div>
                <p className="body-text" style={{ marginBottom: 4 }}>{job.description}</p>

                <MatchBreakdown job={job} />

                <div className="modal-actions" style={{ justifyContent: 'space-between', marginTop: 20 }}>
                    <Link to={`/jobs/${job.id}`} onClick={onClose} className="btn-cancel focus-ring" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        View full details <ArrowRight size={12} />
                    </Link>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={onClose} className="btn-cancel focus-ring">Close</button>
                        <button onClick={onApply} className="btn-save focus-ring">Apply now</button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

export function Toast({ toast }) {
    if (!toast) return null;
    return (
        <div role="status" className="toast">
            <CheckCircle2 size={16} color="#8FD6BE" />
            {toast}
        </div>
    );
}

export { features, steps, pageVariants, cardVariants, fadeUp, stagger, MOCK_JOBS };