import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Flag } from 'lucide-react';
import SubpageShell from './SubpageShell.jsx';
import { api, MatchDial, Toast, VerifiedBadge, ReportListingModal, CompanyReviews, SalaryInsights } from './SharedUI.jsx';
import { addRecentlyViewed } from '../stores/recentlyViewedStore.js';
import { addApplication, hasApplied } from '../stores/applicationsStore.js';
import { getCompanyVerification } from '../apiClient.js';

export default function JobDetailPage() {
    const { id } = useParams();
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
            console.error('Apply failed:', err);
            fireToast('Something went wrong — please try again');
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
                            className={applied ? 'btn-outline focus-ring' : 'btn-save focus-ring'}
                            style={{ width: '100%', justifyContent: 'center', padding: '11px 0', marginBottom: 10 }}
                        >
                            {applied ? 'Applied ✓' : 'Apply now'}
                        </button>
                        <Link
                            to={`/tools/cover-letter?jobId=${job.id}`}
                            className="btn-outline focus-ring"
                            style={{ marginBottom: applied ? 10 : 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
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
