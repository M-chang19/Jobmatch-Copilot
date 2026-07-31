import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkles, FileText, Zap, ArrowRight, Mail, Send, X, Briefcase,
    MapPin, DollarSign, CheckCircle2, LogOut, Plane, Search,
    ShieldCheck, Flag, Star, Plus, Trash2, Download, Copy, TrendingUp,
    User, GraduationCap, Award
} from 'lucide-react';

import { Routes, Route, useNavigate, useParams, Link } from 'react-router-dom';
import { AuthContext } from './AuthContext.jsx';
import { Login } from './pages/Login.jsx';
import { Signup } from './pages/Signup.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { AdminDashboard } from './pages/AdminDashboard.jsx';
import CategoryBrowseDemo from './components/CategoryBrowser.jsx';
import NotificationsBell from './pages/notificationbell.jsx';
import Sidebar from './components/Sidebar.jsx';
import { addApplication, hasApplied } from './applicationsStore.js';
import { addRecentlyViewed } from './recentlyViewedStore.js';
import { saveJobAlert } from './jobAlertsStore.js';
import { getCompanyVerification, getCompanyReviews, submitCompanyReview, reportListing } from './trustSafetyApi.js';
import { getResume, saveResume, newId } from './resumeStore.js';

// TODO: this mock `api` still stands in for real job fetching until your
// backend/database is wired up — swap for your real `./api.js` import then.
// ── Shared Framer Motion animation variants ──────────────────────────────────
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
// ─────────────────────────────────────────────────────────────────────────────

const MOCK_JOBS = [
    {
        id: 1, title: 'Senior Product Designer', company: 'Northstar Labs', location: 'Remote', verified: true,
        description: 'Own end-to-end design for our core matching experience, from research through polished UI.',
        level: 'Senior', salary: '$140k–$170k', match: 92,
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

const api = {
    getJobs: () => new Promise((resolve) => setTimeout(() => resolve(MOCK_JOBS), 500)),
    getJob: (id) => new Promise((resolve) => setTimeout(() => resolve(MOCK_JOBS.find((j) => String(j.id) === String(id)) || null), 400)),
};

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

function MatchDial({ score, size = 56 }) {
    const [animated, setAnimated] = useState(0);
    const radius = (size - 8) / 2;
    const circumference = 2 * Math.PI * radius;
    useEffect(() => { const t = setTimeout(() => setAnimated(score), 150); return () => clearTimeout(t); }, [score]);
    const offset = circumference - (animated / 100) * circumference;
    const color = score >= 85 ? 'var(--green)' : score >= 70 ? 'var(--gold)' : 'var(--muted-soft)';
    return (
        <div className="dial" style={{ width: size, height: size }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border-soft)" strokeWidth="4" />
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.16,1,0.3,1), stroke 400ms' }} />
            </svg>
            <div className="dial-label" style={{ color }}>{score}</div>
        </div>
    );
}

/* ============================================================================
   TRUST & SAFETY UI — verification badge, report listing, company reviews.
   These call trustSafetyApi.js, which hits ASSUMED backend endpoints —
   see the comments in that file for exactly which paths to adjust.
============================================================================ */

function VerifiedBadge({ verified }) {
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

function ReportListingModal({ job, onClose }) {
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
            setSubmitted(true); // still show confirmation so the UX doesn't dead-end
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

function StarRating({ value, size = 14 }) {
    return (
        <span style={{ display: 'inline-flex', gap: 2 }}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={size} fill={n <= value ? '#B8862F' : 'none'} color="#B8862F" strokeWidth={1.5} />
            ))}
        </span>
    );
}

function CompanyReviews({ companyName }) {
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

/* ============================================================================
   SALARY INSIGHTS — static benchmark data by level, shown on job detail page.
   Swap SALARY_BENCHMARKS for a real /api/salary-insights lookup once you
   have real market data to serve.
============================================================================ */
const SALARY_BENCHMARKS = {
    'Entry-level': { low: 55000, high: 75000 },
    'Mid-level': { low: 80000, high: 115000 },
    'Senior': { low: 120000, high: 165000 },
    'Lead': { low: 150000, high: 200000 },
};

// Quick-start openers for the Resume Builder's summary section — clicking
// one appends it to whatever the person has already written.
const SUMMARY_STARTERS = [
    'Results-driven professional with',
    'Passionate about solving',
    'A dedicated [role] skilled in',
    'Proven track record of',
];

function formatUSD(n) {
    return '$' + Math.round(n / 1000) + 'k';
}

function SalaryInsights({ level }) {
    const benchmark = SALARY_BENCHMARKS[level];
    if (!benchmark) return null;
    const mid = (benchmark.low + benchmark.high) / 2;
    const range = benchmark.high - benchmark.low;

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

function Toast({ toast }) {
    if (!toast) return null;
    return (
        <div role="status" className="toast">
            <CheckCircle2 size={16} color="#8FD6BE" />
            {toast}
        </div>
    );
}

function MockFeatureModal({ feature, onClose }) {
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

function MockJobModal({ job, onClose, onApply }) {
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
                <p className="body-text" style={{ marginBottom: 24 }}>{job.description}</p>
                <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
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

function HomePage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [jobQuery, setJobQuery] = useState('');
    const [levelFilter, setLevelFilter] = useState('All levels');
    const [selectedJob, setSelectedJob] = useState(null);
    const [selectedFeature, setSelectedFeature] = useState(null);
    const [toast, setToast] = useState(null);
    const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
    // Defensive: if AuthContext isn't available (e.g. AuthProvider isn't
    // wrapping the app), fall back instead of crashing the whole page.
    const authValue = useContext(AuthContext) || {};
    const user = authValue.user || null;
    const logout = typeof authValue.logout === 'function' ? authValue.logout : () => { };
    const navigate = useNavigate();
    const toastTimer = useRef(null);

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2600);
    }, []);

    useEffect(() => {
        const fetchJobs = async () => {
            try { setJobs(await api.getJobs()); }
            catch (err) { console.error('Failed to fetch jobs:', err); }
            finally { setLoading(false); }
        };
        fetchJobs();
    }, []);

    const handleLogout = () => { logout(); navigate('/'); };
    const handleApplyJob = async () => {
        try {
            await addApplication(selectedJob);
            fireToast(`Applied to ${selectedJob.title}`);
        } catch (err) {
            console.error('Apply failed:', err); fireToast('Something went wrong — please try again');
        } finally {
            setSelectedJob(null);
        }
    };
    const handleContactSubmit = () => {
        if (!contactForm.name || !contactForm.email) { fireToast('Add your name and email first'); return; }
        fireToast('Message sent — we will be in touch');
        setContactForm({ name: '', email: '', message: '' });
    };

    const levelOptions = ['All levels', ...Array.from(new Set(jobs.map((j) => j.level)))];
    const filteredJobs = jobs.filter((j) => {
        const matchesQuery = `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(jobQuery.toLowerCase());
        const matchesLevel = levelFilter === 'All levels' || j.level === levelFilter;
        return matchesQuery && matchesLevel;
    });

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#0B0B0C' }}>
            <Sidebar />
            <div className="jmc" style={{ flex: 1, minWidth: 0 }}>
                <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .jmc {
          --bg:#0B0B0C; --surface:#FFFFFF; --border:rgba(23,26,33,0.10); --border-soft:rgba(23,26,33,0.06);
          --ink:#171A21; --muted:#6B7280; --muted-soft:#9AA0AC;
          --green:#145C4C; --green-soft:rgba(20,92,76,0.08);
          --gold:#B8862F; --coral:#BD5140;
          --bg-ink:#F2F2F0; --bg-muted:#9CA3AF; --bg-border:rgba(255,255,255,0.14);
          --green-bright:#43C39B; --green-bright-soft:rgba(67,195,155,0.15);
          min-height: 100vh; width: 100%; background: var(--bg); color: var(--ink);
          font-family: 'Inter', sans-serif; box-sizing: border-box;
        }
        .jmc *, .jmc *::before, .jmc *::after { box-sizing: border-box; }
        .jmc a { text-decoration: none; color: inherit; }
        .jmc button { font-family: inherit; cursor: pointer; }
        .jmc input, .jmc textarea { font-family: inherit; }
        .jmc ::selection { background: rgba(20,92,76,0.18); }
        .jmc .focus-ring:focus-visible { outline: 2px solid var(--green); outline-offset: 2px; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }

        @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes riseIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseBg { 0%,100% { opacity: 1; } 50% { opacity: 0.6; } }
        .rise { animation: riseIn 500ms ease-out both; }
        @media (prefers-reduced-motion: reduce) { .jmc * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }

        /* header + hero */
        .header { border-bottom: 1px solid var(--bg-border); position: sticky; top: 0; z-index: 40; background: rgba(11,11,12,0.85); backdrop-filter: blur(6px); }
        .nav { max-width: 1152px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; gap: 16px; flex-wrap: wrap; }
        .brand { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 16px; color: var(--bg-ink); }
        .brand-icon { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 6px; background: var(--green-bright); color: #0B0B0C; flex-shrink: 0; }
        .brand-sub { color: var(--bg-muted); font-weight: 400; }
        .nav-center { display: flex; align-items: center; gap: 28px; font-size: 14px; color: var(--bg-muted); }
        .nav-center a:hover { color: var(--bg-ink); }
        .nav-right { display: flex; align-items: center; gap: 14px; font-size: 14px; }
        .link-muted { color: var(--bg-muted); font-size: 13px; }
        .link-muted:hover { color: var(--bg-ink); }
        .link-active { color: var(--green-bright); font-weight: 500; font-size: 13px; }
        .user-chip { font-size: 12px; color: var(--bg-muted); }
        .btn-logout { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; border: 1px solid var(--bg-border); padding: 7px 14px; font-size: 12px; font-weight: 500; background: transparent; color: var(--bg-ink); transition: background 150ms; }
        .btn-logout:hover { background: rgba(255,255,255,0.08); }
        .btn-signup { border-radius: 999px; padding: 9px 18px; font-size: 12px; font-weight: 600; background: var(--green-bright); color: #0B0B0C; }

        @media (max-width: 850px) { .nav-center { display: none; } }
        @media (max-width: 600px) { .nav-hide-sm { display: none; } }

        .hero { max-width: 1152px; margin: 0 auto; padding: 64px 24px 80px; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 56px; align-items: center; }
        @media (max-width: 900px) { .hero { grid-template-columns: 1fr; padding-top: 40px; padding-bottom: 48px; } }
        .eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: var(--green-bright); margin: 0 0 16px; }
        .hero h1 { font-size: clamp(32px, 4.5vw, 48px); font-weight: 600; letter-spacing: -0.01em; line-height: 1.08; margin: 0 0 20px; color: var(--bg-ink); }
        .hero-sub { font-size: 16px; color: var(--bg-muted); max-width: 420px; margin: 0 0 32px; }
        .hero-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .btn-primary { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; padding: 13px 22px; font-size: 14px; font-weight: 600; background: var(--green-bright); color: #0B0B0C; transition: transform 150ms; }
        .btn-primary:hover { transform: translateY(-2px); }
        .btn-outline { border-radius: 999px; border: 1px solid var(--bg-border); padding: 13px 22px; font-size: 14px; font-weight: 500; background: transparent; color: var(--bg-ink); transition: background 150ms; }
        .btn-outline:hover { background: rgba(0,0,0,0.05); }

        /* boarding pass */
        .pass { border-radius: 20px; border: 1px solid var(--border); background: var(--surface); box-shadow: 0 8px 24px rgba(23,26,33,0.06); overflow: hidden; display: flex; }
        .pass-main { flex: 1; padding: 24px; }
        .pass-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
        .pass-title { font-size: 15px; font-weight: 600; margin: 2px 0 0; }
        .pass-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 10px; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; background: var(--green-soft); color: var(--green); white-space: nowrap; }
        .pass-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
        .pass-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .pass-stat { border-radius: 10px; border: 1px solid var(--border-soft); padding: 12px; }
        .pass-stat-value { font-size: 18px; font-weight: 600; }
        .pass-stat-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); margin-top: 2px; }
        .pass-stub { position: relative; width: 112px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; border-left: 1px dashed var(--border); padding: 24px 12px; }
        .punch { position: absolute; left: -9px; width: 18px; height: 18px; border-radius: 999px; background: var(--bg); border: 1px solid var(--border); }
        .pass-stub-label { font-size: 9px; text-transform: uppercase; text-align: center; line-height: 1.3; color: var(--muted); }

        /* sections */
        .section { max-width: 1152px; margin: 0 auto; padding: 80px 24px; }
        .section-alt { border-top: 1px solid var(--border-soft); border-bottom: 1px solid var(--border-soft); background: var(--surface); }
        .section-head { max-width: 480px; margin-bottom: 40px; }
        .section-head h2 { font-size: clamp(24px, 3vw, 30px); font-weight: 600; letter-spacing: -0.01em; margin: 0; }

        .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        @media (max-width: 850px) { .grid-3 { grid-template-columns: 1fr; } }

        .feature-card { text-align: left; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; transition: transform 150ms, box-shadow 150ms; }
        .feature-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(23,26,33,0.08); }
        .feature-icon-badge { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: var(--green-soft); margin-bottom: 16px; }
        .feature-card h3 { font-size: 16px; font-weight: 600; margin: 8px 0; }
        .feature-card p.body-text { color: var(--muted); font-size: 14px; margin: 0 0 16px; }
        .learn-more { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 500; color: var(--green); }

        .step { padding-left: 2px; }
        .step-num { display: block; font-size: 32px; font-weight: 600; margin-bottom: 12px; -webkit-text-stroke: 1px var(--gold); color: transparent; }
        .step h3 { font-size: 16px; font-weight: 600; margin: 0 0 8px; }
        .step p { font-size: 14px; color: var(--muted); margin: 0; }

        .job-skel { border-radius: 16px; height: 190px; background: var(--surface); border: 1px solid var(--border-soft); animation: pulseBg 1.6s ease-in-out infinite; }

        .jobs-filter-bar { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
        .search-wrap { position: relative; flex: 1; min-width: 220px; }
        .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--bg-muted); pointer-events: none; }
        .search-input { width: 100%; border-radius: 999px; border: 1px solid var(--bg-border); padding: 10px 16px 10px 38px; font-size: 14px; background: var(--surface); color: var(--ink); }
        .search-input::placeholder { color: var(--muted-soft); }
        .level-select { border-radius: 999px; border: 1px solid var(--bg-border); padding: 10px 16px; font-size: 13px; background: var(--surface); color: var(--ink); min-width: 150px; }
        .jobs-empty { text-align: center; padding: 48px 20px; border-radius: 16px; border: 1px dashed var(--bg-border); color: var(--bg-muted); font-size: 14px; }

        .job-card { text-align: left; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 22px; display: flex; flex-direction: column; transition: transform 150ms, box-shadow 150ms; }
        .job-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(23,26,33,0.08); }
        .job-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
        .job-card h3 { font-size: 15px; font-weight: 600; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .job-card-meta { font-size: 12px; color: var(--muted); margin: 4px 0 0; }
        .job-card-desc { font-size: 13px; color: var(--muted); margin: 0 0 18px; flex: 1; }
        .job-card-foot { display: flex; align-items: center; gap: 14px; font-size: 11px; color: var(--muted); padding-top: 14px; border-top: 1px solid var(--border-soft); }

        .contact-section { padding: 0; }
        .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; }
        @media (max-width: 850px) { .contact-grid { grid-template-columns: 1fr; } }
        .contact-email { display: flex; align-items: center; gap: 8px; margin-top: 24px; font-size: 14px; color: var(--green); }
        .contact-form-card { border-radius: 16px; border: 1px solid var(--border); background: #F5F5F3; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
        .field-input { width: 100%; border-radius: 8px; border: 1px solid var(--border); padding: 10px 14px; font-size: 14px; background: #fff; color: var(--ink); }
        textarea.field-input { resize: none; }

        .footer { border-top: 1px solid var(--bg-border); }
        .footer-text { max-width: 1152px; margin: 0 auto; padding: 28px 24px; font-size: 12px; color: var(--bg-muted); }

        /* dial */
        .dial { position: relative; flex-shrink: 0; }
        .dial-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }

        /* modal */
        .modal-overlay { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(23,26,33,0.35); }
        .modal-box { width: 100%; max-width: 384px; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
        .modal-box-lg { max-width: 480px; max-height: 85vh; overflow-y: auto; }
        .modal-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
        .feature-modal-head { display: flex; align-items: center; gap: 12px; }
        .feature-modal-head .feature-icon-badge { margin-bottom: 0; }
        .modal-title { font-size: 17px; font-weight: 600; margin: 0; }
        .job-modal-company { font-size: 13px; color: var(--muted); margin: 2px 0 0; }
        .close-btn { padding: 4px; border-radius: 6px; border: none; background: transparent; color: var(--muted); display: flex; flex-shrink: 0; }
        .body-text { font-size: 14px; color: var(--ink); line-height: 1.6; }
        .benefit-list { list-style: none; margin: 0 0 20px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
        .benefit-item { display: flex; align-items: flex-start; gap: 8px; font-size: 14px; }
        .how-box { border-radius: 10px; border: 1px solid var(--border-soft); background: #F5F5F3; padding: 14px; margin-bottom: 14px; }
        .best-for { font-size: 12px; color: var(--muted-soft); margin: 0; }
        .job-meta-row { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; font-size: 12px; color: var(--muted); }
        .job-meta-loc { display: inline-flex; align-items: center; gap: 4px; }
        .modal-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .btn-cancel { border-radius: 8px; border: 1px solid var(--border); padding: 9px 16px; font-size: 12px; font-weight: 500; background: transparent; color: var(--ink); }
        .btn-save { border-radius: 8px; border: none; padding: 9px 16px; font-size: 12px; font-weight: 500; background: var(--green); color: #fff; }

        /* toast */
        .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 70; display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 11px 18px; font-size: 14px; font-weight: 500; box-shadow: 0 10px 30px rgba(0,0,0,0.2); background: var(--ink); color: #fff; animation: toastIn 260ms ease-out; }
      `}</style>

                {/* ---------- HERO ---------- */}
                <section className="hero">
                    <motion.div variants={fadeUp} initial="initial" animate="animate">
                        <p className="eyebrow font-mono">AI-Powered Job Matching</p>
                        <h1 className="font-display">Find the right role, faster.</h1>
                        <p className="hero-sub">JobMatch Copilot analyzes your skills and experience to surface roles worth your time — then helps you apply with confidence.</p>
                        <div className="hero-actions">
                            <Link to="/jobs" className="btn-primary focus-ring">Explore roles <ArrowRight size={15} /></Link>
                            <a href="#how-it-works" className="btn-outline focus-ring">How it works</a>
                        </div>
                    </motion.div>

                    {/* ---------- signature: boarding-pass dashboard preview ---------- */}
                    <motion.div variants={fadeUp} initial="initial" animate="animate" transition={{ delay: 0.15 }}>
                        <Link to="/dashboard" className="pass" style={{ display: 'flex' }}>
                            <div className="pass-main">
                                <div className="pass-header-row">
                                    <div>
                                        <p className="eyebrow font-mono" style={{ marginBottom: 2, color: 'var(--muted)' }}>Boarding pass</p>
                                        <h3 className="pass-title font-display">Copilot dashboard</h3>
                                    </div>
                                    <span className="pass-badge font-mono"><span className="pass-dot" />Cleared</span>
                                </div>
                                <div className="pass-stats">
                                    <div className="pass-stat">
                                        <p className="pass-stat-value font-mono">24</p>
                                        <p className="pass-stat-label">New matches</p>
                                    </div>
                                    <div className="pass-stat">
                                        <p className="pass-stat-value font-mono">3</p>
                                        <p className="pass-stat-label">Next steps</p>
                                    </div>
                                </div>
                            </div>
                            <div className="pass-stub">
                                <span className="punch" style={{ top: -9 }} />
                                <span className="punch" style={{ bottom: -9 }} />
                                <MatchDial score={92} size={52} />
                                <p className="pass-stub-label font-mono">Interview<br />readiness</p>
                            </div>
                        </Link>
                    </motion.div>
                </section>

                <main>
                    {/* ---------- FEATURES ---------- */}
                    <section id="features" className="section">
                        <div className="section-head">
                            <p className="eyebrow font-mono" style={{ color: 'var(--bg-muted)' }}>Capabilities</p>
                            <h2 className="font-display" style={{ color: 'var(--bg-ink)' }}>Why this app is ready for growth</h2>
                        </div>
                        <motion.div className="grid-3" variants={stagger} initial="initial" animate="animate">
                            {features.map((feature, i) => {
                                const Icon = feature.icon;
                                return (
                                    <motion.button key={feature.title} custom={i} variants={cardVariants} onClick={() => setSelectedFeature(feature)} className="feature-card focus-ring">
                                        <span className="feature-icon-badge"><Icon size={18} color="#145C4C" /></span>
                                        <p className="eyebrow font-mono" style={{ color: 'var(--muted)', marginBottom: 4 }}>{feature.category}</p>
                                        <h3 className="font-display">{feature.title}</h3>
                                        <p className="body-text">{feature.description}</p>
                                        <span className="learn-more">Learn more <ArrowRight size={12} /></span>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    </section>

                    {/* ---------- HOW IT WORKS ---------- */}
                    <section id="how-it-works" className="section-alt">
                        <div className="section">
                            <div className="section-head">
                                <p className="eyebrow font-mono" style={{ color: 'var(--muted)' }}>Process</p>
                                <h2 className="font-display">How it works</h2>
                            </div>
                            <div className="grid-3">
                                {steps.map((step, index) => (
                                    <div key={step.title} className="step">
                                        <span className="step-num font-mono">0{index + 1}</span>
                                        <h3 className="font-display">{step.title}</h3>
                                        <p>{step.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ---------- JOBS PREVIEW ---------- */}
                    <section id="jobs" className="section">
                        <div className="panel-header-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40, gap: 16, flexWrap: 'wrap' }}>
                            <div className="section-head" style={{ marginBottom: 0 }}>
                                <p className="eyebrow font-mono" style={{ color: 'var(--bg-muted)' }}>Open roles</p>
                                <h2 className="font-display" style={{ color: 'var(--bg-ink)' }}>Available roles</h2>
                            </div>
                            <Link to="/jobs" className="btn-outline focus-ring">See all jobs <ArrowRight size={14} /></Link>
                        </div>

                        {loading ? (
                            <div className="grid-3">
                                {[0, 1, 2].map((i) => <div key={i} className="job-skel" />)}
                            </div>
                        ) : (
                            <motion.div className="grid-3" variants={stagger} initial="initial" animate="animate">
                                {jobs.slice(0, 3).map((job, i) => (
                                    <motion.button key={job.id} custom={i} variants={cardVariants} onClick={() => setSelectedJob(job)} className="job-card focus-ring">
                                        <div className="job-card-top">
                                            <div style={{ minWidth: 0 }}>
                                                <h3 className="font-display">{job.title}</h3>
                                                <p className="job-card-meta" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                                    {job.company} • {job.location}
                                                    {job.verified && <VerifiedBadge verified={job.verified} />}
                                                </p>
                                            </div>
                                            <MatchDial score={job.match} size={44} />
                                        </div>
                                        <p className="job-card-desc">{job.description}</p>
                                        <div className="job-card-foot font-mono">
                                            <span className="job-meta-loc"><Briefcase size={11} />{job.level}</span>
                                            <span className="job-meta-loc"><DollarSign size={11} />{job.salary}</span>
                                        </div>
                                    </motion.button>
                                ))}
                            </motion.div>
                        )}
                    </section>

                    {/* ---------- CONTACT ---------- */}
                    <section id="contact" className="section-alt contact-section">
                        <div className="section contact-grid">
                            <div>
                                <p className="eyebrow font-mono" style={{ color: 'var(--muted)' }}>Contact</p>
                                <h2 className="font-display" style={{ marginBottom: 14 }}>Ready to bring this experience to life?</h2>
                                <p className="hero-sub" style={{ marginBottom: 0 }}>Use this foundation for a polished hiring platform, recruiter dashboard, or AI assistant.</p>
                                <div className="contact-email"><Mail size={15} /> hello@jobmatchcopilot.dev</div>
                            </div>

                            <div className="contact-form-card">
                                <input value={contactForm.name} onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))} placeholder="Your name" className="field-input focus-ring" />
                                <input value={contactForm.email} onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))} placeholder="Your email" type="email" className="field-input focus-ring" />
                                <textarea value={contactForm.message} onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))} placeholder="Tell us about your idea" rows={4} className="field-input focus-ring" />
                                <button onClick={handleContactSubmit} className="btn-primary focus-ring" style={{ justifyContent: 'center' }}>
                                    Send message <Send size={14} />
                                </button>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="footer">
                    <p className="footer-text">© 2026 JobMatch Copilot. Built for modern recruiting teams.</p>
                </footer>

                <MockJobModal job={selectedJob} onClose={() => setSelectedJob(null)} onApply={handleApplyJob} />
                <MockFeatureModal feature={selectedFeature} onClose={() => setSelectedFeature(null)} />
                <Toast toast={toast} />
            </div>
        </div>
    );
}

/* ============================================================================
   JOBS SUBPAGE — full job browsing experience on its own route (/jobs)
============================================================================ */
function JobsPage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [jobQuery, setJobQuery] = useState('');
    const [levelFilter, setLevelFilter] = useState('All levels');
    const [selectedJob, setSelectedJob] = useState(null);
    const [toast, setToast] = useState(null);
    const toastTimer = useRef(null);

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2600);
    }, []);

    useEffect(() => {
        const fetchJobs = async () => {
            try { setJobs(await api.getJobs()); }
            catch (err) { console.error('Failed to fetch jobs:', err); }
            finally { setLoading(false); }
        };
        fetchJobs();
    }, []);

    const handleApplyJob = async () => {
        try {
            await addApplication(selectedJob);
            fireToast(`Applied to ${selectedJob.title}`);
        } catch (err) {
            console.error('Apply failed:', err); fireToast('Something went wrong — please try again');
        } finally {
            setSelectedJob(null);
        }
    };
    const handleSaveAlert = async () => {
        const parts = [];
        if (jobQuery) parts.push(`"${jobQuery}"`);
        if (levelFilter !== 'All levels') parts.push(levelFilter);
        const label = parts.length ? parts.join(' · ') : 'All new roles';
        try {
            await saveJobAlert({ query: jobQuery, level: levelFilter, label });
            fireToast(`Alert saved: ${label}`);
        } catch (err) {
            console.error('Save alert failed:', err); fireToast('Something went wrong — please try again');
        }
    };
    const levelOptions = ['All levels', ...Array.from(new Set(jobs.map((j) => j.level)))];
    const filteredJobs = jobs.filter((j) => {
        const matchesQuery = `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(jobQuery.toLowerCase());
        const matchesLevel = levelFilter === 'All levels' || j.level === levelFilter;
        return matchesQuery && matchesLevel;
    });

    return (
        <SubpageShell activeNav="jobs" title="Available roles" eyebrow="Open roles">
            {!loading && jobs.length > 0 && (
                <div className="jobs-filter-bar">
                    <div className="search-wrap">
                        <Search size={14} className="search-icon" />
                        <input
                            value={jobQuery}
                            onChange={(e) => setJobQuery(e.target.value)}
                            placeholder="Search by title, company, or location"
                            className="search-input focus-ring"
                        />
                    </div>
                    <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="level-select focus-ring">
                        {levelOptions.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
                    </select>
                    <button onClick={handleSaveAlert} className="btn-outline focus-ring" style={{ whiteSpace: 'nowrap', padding: '10px 18px' }}>
                        Save as alert
                    </button>
                </div>
            )}

            {loading ? (
                <div className="grid-3">
                    {[0, 1, 2].map((i) => <div key={i} className="job-skel" />)}
                </div>
            ) : filteredJobs.length === 0 ? (
                <div className="jobs-empty">No roles match your search. Try a different keyword or level.</div>
            ) : (
                <motion.div className="grid-3" variants={stagger} initial="initial" animate="animate">
                    {filteredJobs.map((job, i) => (
                        <motion.button key={job.id} custom={i} variants={cardVariants} onClick={() => setSelectedJob(job)} className="job-card focus-ring">
                            <div className="job-card-top">
                                <div style={{ minWidth: 0 }}>
                                    <h3 className="font-display">{job.title}</h3>
                                    <p className="job-card-meta" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                        {job.company} • {job.location}
                                        {job.verified && <VerifiedBadge verified={job.verified} />}
                                    </p>
                                </div>
                                <MatchDial score={job.match} size={44} />
                            </div>
                            <p className="job-card-desc">{job.description}</p>
                            <div className="job-card-foot font-mono">
                                <span className="job-meta-loc"><Briefcase size={11} />{job.level}</span>
                                <span className="job-meta-loc"><DollarSign size={11} />{job.salary}</span>
                            </div>
                        </motion.button>
                    ))}
                </motion.div>
            )}

            <MockJobModal job={selectedJob} onClose={() => setSelectedJob(null)} onApply={handleApplyJob} />
            <Toast toast={toast} />
        </SubpageShell>
    );
}

/* ============================================================================
   JOB DETAIL PAGE (/jobs/:id) — full standalone page for a single job
============================================================================ */
function JobDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applied, setApplied] = useState(false);
    const [toast, setToast] = useState(null);
    const [verified, setVerified] = useState(false);
    const [showReport, setShowReport] = useState(false);
    const toastTimer = useRef(null);

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2600);
    }, []);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        api.getJob(id).then(async (result) => {
            if (cancelled) return;
            setJob(result);
            if (result) addRecentlyViewed(result);
            setApplied(result ? await hasApplied(result.id) : false);
            if (result) {
                // Fall back to the job's own `verified` field (useful for mock data)
                // until the real /api/companies/:name/verification endpoint is live.
                const verification = await getCompanyVerification(result.company);
                setVerified(verification?.verified ?? result.verified ?? false);
            }
            setLoading(false);
        });
        return () => { cancelled = true; };
    }, [id]);

    const handleApply = async () => {
        if (!job) return;
        try {
            await addApplication(job);
            setApplied(true);
            fireToast(`Applied to ${job.title} — track it from your Dashboard`);
        } catch (err) {
            console.error('Apply failed:', err); fireToast('Something went wrong — please try again');
        }
    };

    if (loading) {
        return (
            <SubpageShell eyebrow="Open roles" title="Loading role…">
                <div className="job-skel" style={{ height: 320 }} />
            </SubpageShell>
        );
    }

    if (!job) {
        return (
            <SubpageShell eyebrow="Open roles" title="Role not found">
                <div className="jobs-empty">
                    This role doesn't exist or may have been removed.
                    <div style={{ marginTop: 16 }}>
                        <Link to="/jobs" className="btn-outline focus-ring">Back to all jobs</Link>
                    </div>
                </div>
            </SubpageShell>
        );
    }

    return (
        <SubpageShell eyebrow={job.company} title={job.title}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: -20, marginBottom: 20 }}>
                <VerifiedBadge verified={verified} />
                <button
                    onClick={() => setShowReport(true)}
                    className="focus-ring"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', marginLeft: 'auto' }}
                >
                    <Flag size={12} /> Report this listing
                </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 32, alignItems: 'start' }}>
                <div>
                    <div className="job-meta-row font-mono" style={{ marginBottom: 24 }}>
                        <span className="job-meta-loc"><MapPin size={12} />{job.location}</span>
                        <span className="job-meta-loc"><Briefcase size={12} />{job.level}</span>
                        <span className="job-meta-loc"><DollarSign size={12} />{job.salary}</span>
                    </div>

                    <p className="body-text" style={{ marginBottom: 28 }}>{job.description}</p>

                    {job.about && (
                        <div style={{ marginBottom: 28 }}>
                            <h3 className="font-display" style={{ fontSize: 16, marginBottom: 10 }}>About {job.company}</h3>
                            <p className="body-text">{job.about}</p>
                        </div>
                    )}

                    {job.responsibilities && (
                        <div style={{ marginBottom: 28 }}>
                            <h3 className="font-display" style={{ fontSize: 16, marginBottom: 10 }}>Responsibilities</h3>
                            <ul className="benefit-list">
                                {job.responsibilities.map((r) => (
                                    <li key={r} className="benefit-item">
                                        <CheckCircle2 size={14} color="#145C4C" style={{ marginTop: 2, flexShrink: 0 }} />
                                        <span>{r}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {job.requirements && (
                        <div style={{ marginBottom: 28 }}>
                            <h3 className="font-display" style={{ fontSize: 16, marginBottom: 10 }}>Requirements</h3>
                            <ul className="benefit-list">
                                {job.requirements.map((r) => (
                                    <li key={r} className="benefit-item">
                                        <CheckCircle2 size={14} color="#145C4C" style={{ marginTop: 2, flexShrink: 0 }} />
                                        <span>{r}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <CompanyReviews companyName={job.company} />
                </div>

                <div>
                    <div className="card" style={{ position: 'sticky', top: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                            <MatchDial score={job.match} size={72} />
                        </div>
                        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)', marginBottom: 20 }}>Match score</p>
                        <button
                            onClick={handleApply}
                            disabled={applied}
                            className={applied ? 'btn-outline-full focus-ring' : 'btn-save focus-ring'}
                            style={{ width: '100%', justifyContent: 'center', padding: '11px 0', marginBottom: 10 }}
                        >
                            {applied ? 'Applied ✓' : 'Apply now'}
                        </button>
                        <Link
                            to={`/tools/cover-letter?jobId=${job.id}`}
                            className="btn-outline-full focus-ring"
                            style={{ marginBottom: applied ? 10 : 0 }}
                        >
                            <FileText size={12} /> Draft a cover letter
                        </Link>
                        {applied && (
                            <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', margin: '10px 0 0' }}>
                                Track this in your <Link to="/dashboard" style={{ color: 'var(--green)', textDecoration: 'underline' }}>Dashboard</Link>
                            </p>
                        )}
                    </div>
                    <SalaryInsights level={job.level} />
                </div>
            </div>

            <Toast toast={toast} />
            {showReport && <ReportListingModal job={job} onClose={() => setShowReport(false)} />}
        </SubpageShell>
    );
}

/* ============================================================================
   CATEGORIES SUBPAGE (/categories)
============================================================================ */
function CategoriesPage() {
    return (
        <SubpageShell activeNav="categories" title="Browse by field" eyebrow="Categories" contained>
            <CategoryBrowseDemo />
        </SubpageShell>
    );
}

/* ============================================================================
   NOTIFICATIONS SUBPAGE (/notifications)
============================================================================ */
function NotificationsPage() {
    return (
        <SubpageShell activeNav="notifications" title="Notification center" eyebrow="Notifications">
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>Click the bell to view and manage your latest updates.</p>
            <NotificationsBell />
        </SubpageShell>
    );
}

/* ============================================================================
   RESUME BUILDER (/tools/resume-builder)
   Data is stored via resumeStore.js (localStorage today — swap for a real
   backend endpoint later; see comments in that file).
============================================================================ */
function ResumeBuilderPage() {
    const [resume, setResume] = useState(getResume);
    const [toast, setToast] = useState(null);
    const [activeSection, setActiveSection] = useState('contact');
    const toastTimer = useRef(null);

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2200);
    }, []);

    const updateContact = (field, value) => {
        setResume((r) => ({ ...r, contact: { ...r.contact, [field]: value } }));
    };

    const addExperience = () => {
        setResume((r) => ({
            ...r,
            experience: [...r.experience, { id: newId(), title: '', company: '', dates: '', description: '' }],
        }));
    };
    const updateExperience = (id, field, value) => {
        setResume((r) => ({
            ...r,
            experience: r.experience.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
        }));
    };
    const removeExperience = (id) => {
        setResume((r) => ({ ...r, experience: r.experience.filter((e) => e.id !== id) }));
    };

    const addEducation = () => {
        setResume((r) => ({ ...r, education: [...r.education, { id: newId(), school: '', degree: '', dates: '' }] }));
    };
    const updateEducation = (id, field, value) => {
        setResume((r) => ({
            ...r,
            education: r.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
        }));
    };
    const removeEducation = (id) => {
        setResume((r) => ({ ...r, education: r.education.filter((e) => e.id !== id) }));
    };

    const [skillInput, setSkillInput] = useState('');
    const addSkill = () => {
        const s = skillInput.trim();
        if (!s || resume.skills.includes(s)) return;
        setResume((r) => ({ ...r, skills: [...r.skills, s] }));
        setSkillInput('');
    };
    const removeSkill = (s) => {
        setResume((r) => ({ ...r, skills: r.skills.filter((x) => x !== s) }));
    };

    const handleSave = () => {
        saveResume(resume);
        fireToast('Resume saved');
    };

    const handleDownload = () => {
        saveResume(resume);
        const lines = [];
        lines.push(resume.contact.name || 'Your Name');
        lines.push([resume.contact.email, resume.contact.phone, resume.contact.location].filter(Boolean).join(' \u00b7 '));
        lines.push('');
        if (resume.summary) { lines.push('SUMMARY'); lines.push(resume.summary); lines.push(''); }
        if (resume.experience.length) {
            lines.push('EXPERIENCE');
            resume.experience.forEach((e) => {
                lines.push(e.title + ' \u2014 ' + e.company + ' (' + e.dates + ')');
                if (e.description) lines.push(e.description);
                lines.push('');
            });
        }
        if (resume.education.length) {
            lines.push('EDUCATION');
            resume.education.forEach((e) => { lines.push(e.degree + ' \u2014 ' + e.school + ' (' + e.dates + ')'); });
            lines.push('');
        }
        if (resume.skills.length) { lines.push('SKILLS'); lines.push(resume.skills.join(', ')); }

        const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (resume.contact.name || 'resume').replace(/\s+/g, '_') + '.txt';
        a.click();
        URL.revokeObjectURL(url);
        fireToast('Resume downloaded');
    };

    const SECTIONS = [
        { id: 'contact', label: 'Contact', icon: User },
        { id: 'summary', label: 'Summary', icon: FileText },
        { id: 'experience', label: 'Experience', icon: Briefcase },
        { id: 'education', label: 'Education', icon: GraduationCap },
        { id: 'skills', label: 'Skills', icon: Award },
    ];

    const initials = (resume.contact.name || '').split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('').toUpperCase();

    return (
        <SubpageShell eyebrow="Job seeker tools" title="Resume builder">
            <style>{`
        .rb-layout { display: grid; grid-template-columns: 220px 1fr 340px; gap: 24px; align-items: start; }
        @media (max-width: 1100px) { .rb-layout { grid-template-columns: 1fr; } }

        .rb-nav { display: flex; flex-direction: column; gap: 4px; position: sticky; top: 24px; }
        .rb-nav-item {
          display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 10px;
          font-size: 13px; font-weight: 500; color: var(--muted); background: transparent; border: none;
          cursor: pointer; text-align: left; transition: background 150ms, color 150ms;
        }
        .rb-nav-item:hover { background: var(--surface); }
        .rb-nav-item.active { background: var(--surface); color: var(--green); box-shadow: 0 1px 2px rgba(23,26,33,0.06); font-weight: 600; }

        .rb-section-card { border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; }
        .rb-section-head { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
        .rb-section-icon { width: 32px; height: 32px; border-radius: 9px; background: var(--green-soft); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .rb-section-head h3 { font-size: 16px; margin: 0; }

        .rb-entry { border: 1px solid var(--border-soft); border-radius: 12px; padding: 16px; margin-bottom: 12px; background: #FAFAF8; }
        .rb-entry-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
        .rb-remove-btn {
          font-size: 12px; color: var(--coral); background: none; border: none; cursor: pointer;
          display: inline-flex; align-items: center; gap: 4px; padding: 2px 0;
        }
        .rb-add-btn {
          display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600;
          color: var(--green); background: var(--green-soft); border: none; border-radius: 8px;
          padding: 7px 13px; cursor: pointer; transition: filter 150ms;
        }
        .rb-add-btn:hover { filter: brightness(0.96); }

        .rb-skill-chip {
          display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500;
          background: var(--green-soft); color: var(--green); padding: 6px 11px; border-radius: 999px;
        }

        .rb-actions { display: flex; gap: 10px; margin-top: 20px; }

        /* live preview */
        .rb-preview { position: sticky; top: 24px; border-radius: 16px; background: #ffffff; border: 1px solid var(--border);
          box-shadow: 0 12px 32px rgba(23,26,33,0.08); padding: 28px 26px; max-height: calc(100vh - 48px); overflow-y: auto; }
        .rb-preview-head { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 2px solid var(--ink); }
        .rb-preview-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--green); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 15px; flex-shrink: 0; }
        .rb-preview-name { font-size: 19px; font-weight: 600; margin: 0; color: var(--ink); }
        .rb-preview-contact { font-size: 11px; color: var(--muted); margin: 3px 0 0; }
        .rb-preview-section { margin-bottom: 18px; }
        .rb-preview-label { font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--green); margin: 0 0 8px; }
        .rb-preview-summary { font-size: 12.5px; color: var(--ink); line-height: 1.6; margin: 0; }
        .rb-preview-entry { margin-bottom: 12px; }
        .rb-preview-entry-title { font-size: 13px; font-weight: 600; margin: 0; color: var(--ink); }
        .rb-preview-entry-sub { font-size: 11.5px; color: var(--muted); margin: 1px 0 4px; }
        .rb-preview-entry-desc { font-size: 12px; color: var(--ink); line-height: 1.5; margin: 0; }
        .rb-preview-skills { display: flex; flex-wrap: wrap; gap: 6px; }
        .rb-preview-skill { font-size: 11px; background: #F2F2F0; color: var(--ink); padding: 4px 9px; border-radius: 999px; }
        .rb-preview-empty { font-size: 12px; color: var(--muted-soft); font-style: italic; }

        /* summary section */
        .rb-summary-prompts { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
        .rb-prompt-chip {
          display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 500;
          color: var(--green); background: var(--green-soft); border: 1px dashed rgba(20,92,76,0.3);
          border-radius: 999px; padding: 6px 12px; cursor: pointer; transition: background 150ms, transform 150ms;
        }
        .rb-prompt-chip:hover { background: rgba(20,92,76,0.14); transform: translateY(-1px); }

        .rb-summary-box {
          position: relative; border-radius: 12px; background: #FAFAF8; border: 1px solid var(--border-soft);
          padding: 20px 20px 14px 44px;
        }
        .rb-summary-quote {
          position: absolute; top: 8px; left: 16px; font-family: 'Fraunces', serif; font-size: 40px;
          color: var(--green); opacity: 0.35; line-height: 1; user-select: none;
        }
        .rb-summary-textarea {
          width: 100%; border: none; background: transparent; resize: none; font-size: 14.5px;
          line-height: 1.65; color: var(--ink); font-family: 'Fraunces', serif; font-style: italic;
          padding: 0; outline: none;
        }
        .rb-summary-textarea::placeholder { color: var(--muted-soft); opacity: 0.85; }
        .rb-summary-meta {
          display: flex; justify-content: flex-end; gap: 14px; margin-top: 8px;
          font-size: 11px; color: var(--muted-soft); font-family: 'IBM Plex Mono', monospace;
        }
      `}</style>

            <div className="rb-layout">
                {/* ---- section nav ---- */}
                <nav className="rb-nav">
                    {SECTIONS.map((s) => {
                        const Icon = s.icon;
                        return (
                            <button key={s.id} className={'rb-nav-item focus-ring' + (activeSection === s.id ? ' active' : '')} onClick={() => setActiveSection(s.id)}>
                                <Icon size={15} /> {s.label}
                            </button>
                        );
                    })}
                </nav>

                {/* ---- editable form ---- */}
                <div>
                    {activeSection === 'contact' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head">
                                <span className="rb-section-icon"><User size={16} color="#145C4C" /></span>
                                <h3 className="font-display">Contact info</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <input value={resume.contact.name} onChange={(e) => updateContact('name', e.target.value)} placeholder="Full name" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                                <input value={resume.contact.email} onChange={(e) => updateContact('email', e.target.value)} placeholder="Email" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                                <input value={resume.contact.phone} onChange={(e) => updateContact('phone', e.target.value)} placeholder="Phone" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                                <input value={resume.contact.location} onChange={(e) => updateContact('location', e.target.value)} placeholder="Location" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                            </div>
                        </div>
                    )}

                    {activeSection === 'summary' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head">
                                <span className="rb-section-icon"><FileText size={16} color="#145C4C" /></span>
                                <h3 className="font-display">Summary</h3>
                            </div>
                            <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '-8px 0 14px' }}>
                                A 2\u20133 sentence intro that sits at the top of your resume \u2014 make it count.
                            </p>

                            <div className="rb-summary-prompts">
                                {SUMMARY_STARTERS.map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setResume((r) => ({
                                            ...r,
                                            summary: r.summary ? r.summary.trimEnd() + ' ' + p : p,
                                        }))}
                                        className="rb-prompt-chip focus-ring"
                                    >
                                        <Sparkles size={11} /> {p}
                                    </button>
                                ))}
                            </div>

                            <div className="rb-summary-box">
                                <span className="rb-summary-quote">\u201c</span>
                                <textarea
                                    value={resume.summary}
                                    onChange={(e) => setResume((r) => ({ ...r, summary: e.target.value }))}
                                    rows={6}
                                    placeholder="Results-driven product designer with 5+ years of experience turning complex problems into simple, elegant interfaces\u2026"
                                    className="rb-summary-textarea focus-ring"
                                />
                            </div>
                            <div className="rb-summary-meta">
                                <span>{resume.summary.trim() ? resume.summary.trim().split(/\s+/).length : 0} words</span>
                                <span>{resume.summary.length} characters</span>
                            </div>
                        </div>
                    )}

                    {activeSection === 'experience' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head" style={{ justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span className="rb-section-icon"><Briefcase size={16} color="#145C4C" /></span>
                                    <h3 className="font-display">Experience</h3>
                                </div>
                                <button onClick={addExperience} className="rb-add-btn focus-ring"><Plus size={12} /> Add role</button>
                            </div>
                            {resume.experience.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>No experience added yet.</p>}
                            {resume.experience.map((exp) => (
                                <div key={exp.id} className="rb-entry">
                                    <div className="rb-entry-row">
                                        <input value={exp.title} onChange={(e) => updateExperience(exp.id, 'title', e.target.value)} placeholder="Job title" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                                        <input value={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} placeholder="Company" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                                    </div>
                                    <input value={exp.dates} onChange={(e) => updateExperience(exp.id, 'dates', e.target.value)} placeholder="Dates (e.g. 2022\u2013Present)" className="field-input focus-ring" style={{ marginBottom: 10 }} />
                                    <textarea value={exp.description} onChange={(e) => updateExperience(exp.id, 'description', e.target.value)} placeholder="What did you do?" rows={2} className="field-input focus-ring" style={{ resize: 'none', marginBottom: 10 }} />
                                    <button onClick={() => removeExperience(exp.id)} className="rb-remove-btn focus-ring"><Trash2 size={12} /> Remove</button>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSection === 'education' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head" style={{ justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span className="rb-section-icon"><GraduationCap size={16} color="#145C4C" /></span>
                                    <h3 className="font-display">Education</h3>
                                </div>
                                <button onClick={addEducation} className="rb-add-btn focus-ring"><Plus size={12} /> Add school</button>
                            </div>
                            {resume.education.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>No education added yet.</p>}
                            {resume.education.map((edu) => (
                                <div key={edu.id} className="rb-entry">
                                    <div className="rb-entry-row">
                                        <input value={edu.degree} onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)} placeholder="Degree" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                                        <input value={edu.school} onChange={(e) => updateEducation(edu.id, 'school', e.target.value)} placeholder="School" className="field-input focus-ring" style={{ marginBottom: 0 }} />
                                    </div>
                                    <input value={edu.dates} onChange={(e) => updateEducation(edu.id, 'dates', e.target.value)} placeholder="Dates" className="field-input focus-ring" style={{ marginBottom: 10 }} />
                                    <button onClick={() => removeEducation(edu.id)} className="rb-remove-btn focus-ring"><Trash2 size={12} /> Remove</button>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSection === 'skills' && (
                        <div className="rb-section-card">
                            <div className="rb-section-head">
                                <span className="rb-section-icon"><Award size={16} color="#145C4C" /></span>
                                <h3 className="font-display">Skills</h3>
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                                <input
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                                    placeholder="Add a skill and press Enter"
                                    className="field-input focus-ring"
                                    style={{ marginBottom: 0 }}
                                />
                                <button onClick={addSkill} className="rb-add-btn focus-ring">Add</button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {resume.skills.map((s) => (
                                    <span key={s} className="rb-skill-chip">
                                        {s}
                                        <button onClick={() => removeSkill(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'inherit' }}>
                                            <X size={11} />
                                        </button>
                                    </span>
                                ))}
                                {resume.skills.length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)' }}>No skills added yet.</p>}
                            </div>
                        </div>
                    )}

                    <div className="rb-actions">
                        <button onClick={handleSave} className="btn-cancel focus-ring">Save</button>
                        <button onClick={handleDownload} className="btn-save focus-ring" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Download size={13} /> Download as .txt
                        </button>
                    </div>
                </div>

                {/* ---- live preview ---- */}
                <div className="rb-preview">
                    <div className="rb-preview-head">
                        <span className="rb-preview-avatar">{initials || <User size={18} />}</span>
                        <div>
                            <p className="rb-preview-name font-display">{resume.contact.name || 'Your Name'}</p>
                            <p className="rb-preview-contact">
                                {[resume.contact.email, resume.contact.phone, resume.contact.location].filter(Boolean).join(' \u00b7 ') || 'Add your contact info'}
                            </p>
                        </div>
                    </div>

                    <div className="rb-preview-section">
                        <p className="rb-preview-label">Summary</p>
                        {resume.summary ? <p className="rb-preview-summary">{resume.summary}</p> : <p className="rb-preview-empty">No summary yet</p>}
                    </div>

                    <div className="rb-preview-section">
                        <p className="rb-preview-label">Experience</p>
                        {resume.experience.length === 0 && <p className="rb-preview-empty">No experience added</p>}
                        {resume.experience.map((exp) => (
                            <div key={exp.id} className="rb-preview-entry">
                                <p className="rb-preview-entry-title">{exp.title || 'Job title'}</p>
                                <p className="rb-preview-entry-sub">{exp.company || 'Company'}{exp.dates ? ' \u00b7 ' + exp.dates : ''}</p>
                                {exp.description && <p className="rb-preview-entry-desc">{exp.description}</p>}
                            </div>
                        ))}
                    </div>

                    <div className="rb-preview-section">
                        <p className="rb-preview-label">Education</p>
                        {resume.education.length === 0 && <p className="rb-preview-empty">No education added</p>}
                        {resume.education.map((edu) => (
                            <div key={edu.id} className="rb-preview-entry">
                                <p className="rb-preview-entry-title">{edu.degree || 'Degree'}</p>
                                <p className="rb-preview-entry-sub">{edu.school || 'School'}{edu.dates ? ' \u00b7 ' + edu.dates : ''}</p>
                            </div>
                        ))}
                    </div>

                    <div className="rb-preview-section" style={{ marginBottom: 0 }}>
                        <p className="rb-preview-label">Skills</p>
                        {resume.skills.length === 0 ? (
                            <p className="rb-preview-empty">No skills added</p>
                        ) : (
                            <div className="rb-preview-skills">
                                {resume.skills.map((s) => <span key={s} className="rb-preview-skill">{s}</span>)}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Toast toast={toast} />
        </SubpageShell>
    );
}

/* ============================================================================
   COVER LETTER GENERATOR (/tools/cover-letter?jobId=...)
   Generates a starting draft from resume data + the target job, fully
   editable before copy/download.
============================================================================ */
function CoverLetterPage() {
    const [searchJobId, setSearchJobId] = useState(() => new URLSearchParams(window.location.search).get('jobId'));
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
        if (searchJobId) {
            api.getJob(searchJobId).then(setJob);
        }
    }, [searchJobId]);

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

/* ============================================================================
   SHARED SUBPAGE SHELL — gives every subpage the same header/nav/footer
   as the home page, so navigating feels consistent across real routes.
============================================================================ */
function SubpageShell({ eyebrow, title, children, contained }) {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#0B0B0C' }}>
            <Sidebar />
            <div className="jmc" style={{ flex: 1, minWidth: 0 }}>
                <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .jmc {
          --bg:#0B0B0C; --surface:#FFFFFF; --border:rgba(23,26,33,0.10); --border-soft:rgba(23,26,33,0.06);
          --ink:#171A21; --muted:#6B7280; --muted-soft:#9AA0AC;
          --green:#145C4C; --green-soft:rgba(20,92,76,0.08);
          --gold:#B8862F; --coral:#BD5140;
          --bg-ink:#F2F2F0; --bg-muted:#9CA3AF; --bg-border:rgba(255,255,255,0.14);
          --green-bright:#43C39B; --green-bright-soft:rgba(67,195,155,0.15);
          min-height: 100vh; width: 100%; background: var(--bg); color: var(--ink);
          font-family: 'Inter', sans-serif; box-sizing: border-box;
        }
        .jmc *, .jmc *::before, .jmc *::after { box-sizing: border-box; }
        .jmc a { text-decoration: none; color: inherit; }
        .jmc button { font-family: inherit; cursor: pointer; }
        .jmc input, .jmc textarea { font-family: inherit; }
        .jmc .focus-ring:focus-visible { outline: 2px solid var(--green); outline-offset: 2px; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }

        .subpage-main { max-width: 1152px; margin: 0 auto; padding: 48px 24px 80px; }
        .subpage-main.contained { max-width: 1152px; }
        .subpage-head { max-width: 640px; margin-bottom: 40px; }
        .eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: var(--bg-muted); margin: 0 0 12px; }
        .subpage-head h1 { font-size: clamp(28px, 4vw, 38px); font-weight: 600; letter-spacing: -0.01em; margin: 0; color: var(--bg-ink); }
        .back-link { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--bg-muted); margin-bottom: 20px; }
        .back-link:hover { color: var(--bg-ink); }

        .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        @media (max-width: 850px) { .grid-3 { grid-template-columns: 1fr; } }

        .job-skel { border-radius: 16px; height: 190px; background: var(--surface); border: 1px solid var(--border-soft); }
        .jobs-filter-bar { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
        .search-wrap { position: relative; flex: 1; min-width: 220px; }
        .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--bg-muted); pointer-events: none; }
        .search-input { width: 100%; border-radius: 999px; border: 1px solid var(--bg-border); padding: 10px 16px 10px 38px; font-size: 14px; background: var(--surface); color: var(--ink); }
        .level-select { border-radius: 999px; border: 1px solid var(--bg-border); padding: 10px 16px; font-size: 13px; background: var(--surface); color: var(--ink); min-width: 150px; }
        .jobs-empty { text-align: center; padding: 48px 20px; border-radius: 16px; border: 1px dashed var(--bg-border); color: var(--bg-muted); font-size: 14px; }

        .job-card { text-align: left; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 22px; display: flex; flex-direction: column; transition: transform 150ms, box-shadow 150ms; }
        .job-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(23,26,33,0.08); }
        .job-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
        .job-card h3 { font-size: 15px; font-weight: 600; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .job-card-meta { font-size: 12px; color: var(--muted); margin: 4px 0 0; }
        .job-card-desc { font-size: 13px; color: var(--muted); margin: 0 0 18px; flex: 1; }
        .job-card-foot { display: flex; align-items: center; gap: 14px; font-size: 11px; color: var(--muted); padding-top: 14px; border-top: 1px solid var(--border-soft); }

        .dial { position: relative; flex-shrink: 0; }
        .dial-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }

        .modal-overlay { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(23,26,33,0.35); }
        .modal-box { width: 100%; max-width: 384px; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
        .modal-box-lg { max-width: 480px; max-height: 85vh; overflow-y: auto; }
        .modal-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
        .feature-modal-head { display: flex; align-items: center; gap: 12px; }
        .feature-icon-badge { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: var(--green-soft); }
        .modal-title { font-size: 17px; font-weight: 600; margin: 0; }
        .job-modal-company { font-size: 13px; color: var(--muted); margin: 2px 0 0; }
        .close-btn { padding: 4px; border-radius: 6px; border: none; background: transparent; color: var(--muted); display: flex; flex-shrink: 0; }
        .body-text { font-size: 14px; color: var(--ink); line-height: 1.6; }
        .job-meta-row { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; font-size: 12px; color: var(--muted); }
        .job-meta-loc { display: inline-flex; align-items: center; gap: 4px; }
        .modal-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .btn-cancel { border-radius: 8px; border: 1px solid var(--border); padding: 9px 16px; font-size: 12px; font-weight: 500; background: transparent; color: var(--ink); }
        .btn-save { border-radius: 8px; border: none; padding: 9px 16px; font-size: 12px; font-weight: 500; background: var(--green); color: #fff; }

        @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
        .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 70; display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 11px 18px; font-size: 14px; font-weight: 500; box-shadow: 0 10px 30px rgba(0,0,0,0.2); background: var(--ink); color: #fff; animation: toastIn 260ms ease-out; }

        .footer { border-top: 1px solid var(--bg-border); }
        .footer-text { max-width: 1152px; margin: 0 auto; padding: 28px 24px; font-size: 12px; color: var(--bg-muted); }
      `}</style>

                <motion.main
                    className={`subpage-main ${contained ? 'contained' : ''}`}
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                >
                    <Link to="/" className="back-link focus-ring">← Back to home</Link>
                    <div className="subpage-head">
                        <p className="eyebrow font-mono">{eyebrow}</p>
                        <h1 className="font-display">{title}</h1>
                    </div>
                    {children}
                </motion.main>

                <footer className="footer">
                    <p className="footer-text">© 2026 JobMatch Copilot. Built for modern recruiting teams.</p>
                </footer>
            </div>
        </div>
    );
}

/* ============================================================================
   404 PAGE — catches any route that doesn't match one of the routes above
============================================================================ */
function NotFoundPage() {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#0B0B0C' }}>
            <Sidebar />
            <div className="jmc" style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        .jmc { --bg:#0B0B0C; --bg-ink:#F2F2F0; --bg-muted:#9CA3AF; --green-bright:#43C39B; min-height: 100vh; width: 100%; background: var(--bg); font-family: 'Inter', sans-serif; box-sizing: border-box; }
        .jmc a { text-decoration: none; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
        .nf-code { font-family: 'IBM Plex Mono', monospace; font-size: 13px; letter-spacing: 0.2em; color: var(--green-bright); text-transform: uppercase; margin: 0 0 16px; }
        .nf-title { font-size: clamp(32px, 5vw, 52px); font-weight: 600; color: var(--bg-ink); margin: 0 0 14px; }
        .nf-sub { font-size: 15px; color: var(--bg-muted); max-width: 380px; margin: 0 auto 32px; }
        .nf-btn { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; padding: 13px 24px; font-size: 14px; font-weight: 600; background: var(--green-bright); color: #0B0B0C; }
      `}</style>
                <div style={{ textAlign: 'center', padding: '0 24px' }}>
                    <p className="nf-code">404 — Not found</p>
                    <h1 className="nf-title font-display">This page took a wrong turn.</h1>
                    <p className="nf-sub">The page you're looking for doesn't exist or may have moved. Let's get you back on track.</p>
                    <Link to="/" className="nf-btn">Back to home <ArrowRight size={15} /></Link>
                </div>
            </div>
        </div>
    );
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/tools/resume-builder" element={<ResumeBuilderPage />} />
            <Route path="/tools/cover-letter" element={<CoverLetterPage />} />
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default App;