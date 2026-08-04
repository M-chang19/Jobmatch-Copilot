import React, { useState, useEffect, useRef, useCallback, useContext } from 'react';
import {
    Bookmark, Trash2, ExternalLink, Search, LogOut, Send, CheckCircle2, X,
    Pencil, MapPin, Radar, ChevronRight, Plane, FileText, UploadCloud
} from 'lucide-react';

/* ============================================================================
   Uses real react-router-dom Link/useNavigate, so Home/Dashboard/Logout
   navigate for real.
============================================================================ */

import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import { getApplications, updateApplicationStatus, removeApplication, APPLICATION_STATUSES } from '../stores/applicationsStore.js';
import { getRecentlyViewed } from '../stores/recentlyViewedStore.js';
import { getJobAlerts, removeJobAlert } from '../stores/jobAlertsStore.js';


function useCountUp(target) {
    return target;
}

function MatchDial({ score, size = 56 }) {
    const [animated, setAnimated] = useState(score);
    const radius = (size - 8) / 2;
    const circumference = 2 * Math.PI * radius;
    useEffect(() => { setAnimated(score); }, [score]);
    const offset = circumference - (animated / 100) * circumference;
    const color = score >= 85 ? 'var(--green)' : score >= 70 ? 'var(--gold)' : 'var(--muted-soft)';
    return (
        <div className="dial" style={{ width: size, height: size }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border-soft)" strokeWidth="4" />
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.16,1,0.3,1), stroke 400ms' }} />
            </svg>
            <div className="dial-label" style={{ color }}>{score}</div>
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

export function Dashboard() {
    const auth = useContext(AuthContext) || {};
    const user = auth.user || { name: 'User', email: 'user@jobmatch.dev' };
    const logout = auth.logout || (() => { });
    const navigate = useNavigate();


    const [savedJobs, setSavedJobs] = useState([
        { id: 1, title: 'Senior Product Designer', company: 'Northstar Labs', location: 'Remote', level: 'Senior', savedAt: '2 days ago', match: 92 },
        { id: 3, title: 'Frontend Developer', company: 'Apex Commerce', location: 'Berlin', level: 'Mid-level', savedAt: '1 week ago', match: 78 },
    ]);
    const [removingId, setRemovingId] = useState(null);
    const [query, setQuery] = useState('');
    const [toast, setToast] = useState(null);
    const [showEdit, setShowEdit] = useState(false);
    const [editTab, setEditTab] = useState('profile');
    const [resumeName, setResumeName] = useState('resume_muhammad.pdf');
    const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });
    const [profile, setProfile] = useState({ name: user.name, email: user.email });
    const [draft, setDraft] = useState(profile);
    const [applications, setApplications] = useState([]);
    const [recentlyViewed, setRecentlyViewed] = useState([]);
    const [jobAlerts, setJobAlerts] = useState([]);
    const [dashboardLoading, setDashboardLoading] = useState(false);
    const toastTimer = useRef(null);

    const loadApplications = useCallback(async () => {
        const apps = await getApplications();
        setApplications(apps);
    }, []);

    useEffect(() => {
        let cancelled = false;
        Promise.all([loadApplications(), getJobAlerts().then(setJobAlerts)]).finally(() => {
            if (!cancelled) setDashboardLoading(false);
        });
        setRecentlyViewed(getRecentlyViewed());
        return () => { cancelled = true; };
    }, [loadApplications]);

    const deleteAlert = async (alertId) => {
        try {
            await removeJobAlert(alertId);
            setJobAlerts((prev) => prev.filter((a) => a._id !== alertId));
            fireToast('Alert removed');
        } catch (err) {
            console.error('Remove alert failed:', err); fireToast('Something went wrong — please try again');
        }
    };

    const changeStatus = async (appId, status) => {
        try {
            await updateApplicationStatus(appId, status);
            setApplications((prev) => prev.map((a) => (a._id === appId || a.id === appId ? { ...a, status } : a)));
        } catch (err) {
            console.error('Update status failed:', err); fireToast('Something went wrong — please try again');
        }
    };
    const deleteApplication = async (appId) => {
        try {
            await removeApplication(appId);
            setApplications((prev) => prev.filter((a) => a._id !== appId && a.id !== appId));
            fireToast('Application removed');
        } catch (err) {
            console.error('Remove application failed:', err); fireToast('Something went wrong — please try again');
        }
    };

    const fireToast = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 2400);
    }, []);

    if (!user) { navigate('/login'); return null; }

    const requestRemove = (id) => setRemovingId(id);
    const confirmRemove = (id) => {
        const job = savedJobs.find((j) => j.id === id);
        setSavedJobs((prev) => prev.filter((j) => j.id !== id));
        setRemovingId(null);
        fireToast(`Removed "${job.title}" from saved jobs`);
    };
    const cancelRemove = () => setRemovingId(null);
    const openEdit = () => {
        setDraft(profile);
        setPasswordForm({ current: '', next: '', confirm: '' });
        setEditTab('profile');
        setShowEdit(true);
    };
    const handleResumeUpload = (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) { setResumeName(file.name); fireToast('Resume ready — save to confirm'); }
    };
    const saveEdit = () => {
        const { current, next, confirm } = passwordForm;
        if (current || next || confirm) {
            if (!current) { fireToast('Enter your current password'); return; }
            if (next.length < 8) { fireToast('New password must be at least 8 characters'); return; }
            if (next !== confirm) { fireToast('New password and confirmation don\'t match'); return; }
            // integration: PATCH /api/account/password { current, next }
        }
        setProfile(draft); // integration: PATCH /api/account/profile { name, email }
        // integration: resumeName change -> upload file to POST /api/account/resume
        setPasswordForm({ current: '', next: '', confirm: '' });
        setShowEdit(false);
        fireToast('Profile updated');
    };

    const filteredJobs = savedJobs.filter((j) =>
        `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(query.toLowerCase())
    );

    const stats = [
        { label: 'Matches', value: 24 },
        { label: 'Saved jobs', value: savedJobs.length },
        { label: 'Applications', value: applications.length },
    ];

    const activity = [
        { icon: Bookmark, tone: '#B8862F', text: 'Saved', bold: 'Frontend Developer', time: '2 hours ago' },
        { icon: Send, tone: '#145C4C', text: 'Applied to', bold: 'Data Analyst', time: '1 day ago' },
        { icon: CheckCircle2, tone: '#145C4C', text: 'Account created', bold: '', time: '1 week ago' },
    ];

    const initials = profile.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#0B0B0C' }}>
            <Sidebar />
            <div className="jmc" style={{ flex: 1, minWidth: 0 }}>
                <style>{`
        .jmc {
          --bg:#0B0B0C; --surface:#FFFFFF; --border:rgba(23,26,33,0.10); --border-soft:rgba(23,26,33,0.06);
          --ink:#171A21; --muted:#6B7280; --muted-soft:#9AA0AC;
          --green:#145C4C; --green-soft:rgba(20,92,76,0.08);
          --gold:#B8862F; --coral:#BD5140; --coral-soft:rgba(189,81,64,0.08);
          --bg-ink:#F2F2F0; --bg-muted:#9CA3AF; --bg-border:rgba(255,255,255,0.14);
          --green-bright:#43C39B; --green-bright-soft:rgba(67,195,155,0.15);
          min-height: 100vh; width: 100%; background: var(--bg); color: var(--ink);
          font-family: 'Inter', sans-serif; box-sizing: border-box;
        }
        .jmc *, .jmc *::before, .jmc *::after { box-sizing: border-box; }
        .jmc a { text-decoration: none; color: inherit; }
        .jmc button { font-family: inherit; cursor: pointer; }
        .jmc input { font-family: inherit; }
        .jmc ::selection { background: rgba(20,92,76,0.18); }
        .jmc .focus-ring:focus-visible { outline: 2px solid var(--green); outline-offset: 2px; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }

        @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @media (prefers-reduced-motion: reduce) { .jmc * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }

        /* main layout */
        .main { max-width: 1152px; margin: 0 auto; padding: 40px 24px; }
        .eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: var(--bg-muted); margin: 0 0 8px; }
        .h1 { font-size: clamp(28px, 4vw, 36px); font-weight: 600; letter-spacing: -0.01em; margin: 0; line-height: 1.15; color: var(--bg-ink); }
        .sub { margin: 8px 0 0; font-size: 14px; color: var(--bg-muted); }
        .hero-block { margin-bottom: 40px; }

        .grid-main { display: grid; grid-template-columns: 320px 1fr; gap: 24px; align-items: start; }
        @media (max-width: 900px) { .grid-main { grid-template-columns: 1fr; } }
        @keyframes pulseBg { 0%,100% { opacity: 1; } 50% { opacity: 0.55; } }
        .dash-skel { border-radius: 16px; background: var(--surface); border: 1px solid var(--border-soft); animation: pulseBg 1.6s ease-in-out infinite; }

        .card { border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; }
        .panel-title { font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); margin: 0 0 16px; }

        .profile-row { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
        .avatar { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; background: var(--green-soft); color: var(--green); flex-shrink: 0; }
        .profile-name { font-weight: 500; font-size: 14px; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .profile-email { font-size: 12px; color: var(--muted); margin: 2px 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .btn-outline-full { width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; border-radius: 8px; border: 1px solid var(--border); padding: 9px 0; font-size: 12px; font-weight: 500; background: transparent; color: var(--ink); transition: background 150ms; }
        .btn-outline-full:hover { background: rgba(0,0,0,0.05); }

        .stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border-soft); }
        .stat-cell { border-radius: 8px; border: 1px solid var(--border-soft); padding: 12px 4px; text-align: center; }
        .stat-value { font-size: 18px; font-weight: 600; color: var(--green); }
        .stat-label { font-size: 10px; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }

        .col-flex { display: flex; flex-direction: column; gap: 24px; }
        .panel-header-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
        .view-all-link { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 500; color: var(--green); }

        .search-wrap { position: relative; margin-bottom: 16px; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--muted-soft); pointer-events: none; }
        .search-input { width: 100%; border-radius: 8px; border: 1px solid var(--border); padding: 9px 12px 9px 36px; font-size: 14px; background: #fff; color: var(--ink); }

        .job-list { display: flex; flex-direction: column; gap: 8px; }
        .job-row { display: flex; align-items: center; gap: 16px; border-radius: 12px; border: 1px solid var(--border-soft); padding: 14px; transition: background 150ms; }

        .job-row:hover { background: rgba(0,0,0,0.02); }
        .job-info { min-width: 0; flex: 1; }
        .job-title { font-size: 14px; font-weight: 500; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .job-meta { font-size: 12px; color: var(--muted); margin: 4px 0 0; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
        .job-meta-loc { display: inline-flex; align-items: center; gap: 3px; }
        .job-saved { font-size: 11px; color: var(--muted-soft); margin: 4px 0 0; }
        .job-actions { display: flex; align-items: center; gap: 2px; flex-shrink: 0; }
        .icon-btn { padding: 8px; border-radius: 8px; border: none; background: transparent; display: flex; transition: background 150ms; }
        .icon-btn:hover { background: rgba(0,0,0,0.06); }
        .confirm-row { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .confirm-text { font-size: 12px; color: var(--muted); margin-right: 2px; }
        .btn-danger-sm { border-radius: 6px; border: none; padding: 6px 10px; font-size: 12px; font-weight: 500; background: var(--coral); color: #fff; }
        .btn-plain-sm { border-radius: 6px; border: 1px solid var(--border); padding: 6px 10px; font-size: 12px; font-weight: 500; background: transparent; color: var(--ink); }

        .empty-state { text-align: center; padding: 40px 16px; border-radius: 12px; border: 1px dashed rgba(23,26,33,0.14); }
        .empty-text { font-size: 14px; color: var(--muted); margin: 12px 0 0; }

        .activity-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; }
        .activity-row + .activity-row { border-top: 1px solid var(--border-soft); }
        .activity-icon { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .activity-text { flex: 1; font-size: 14px; margin: 0; }
        .activity-time { font-size: 11px; color: var(--muted-soft); flex-shrink: 0; }

        .footer { border-top: 1px solid var(--bg-border); margin-top: 24px; }
        .footer-text { max-width: 1152px; margin: 0 auto; padding: 24px; font-size: 12px; color: var(--bg-muted); }

        /* dial */
        .dial { position: relative; flex-shrink: 0; }
        .dial-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }

        /* modal */
        .modal-overlay { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(23,26,33,0.35); }
        .modal-box { width: 100%; max-width: 420px; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
        .tab-row { display: flex; gap: 20px; margin-bottom: 20px; border-bottom: 1px solid var(--border-soft); }
        .tab-btn { padding: 0 0 10px; font-size: 13px; font-weight: 500; color: var(--muted); background: none; border: none; border-bottom: 2px solid transparent; margin-bottom: -1px; }
        .tab-btn.active { color: var(--green); border-bottom-color: var(--green); }
        .resume-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; margin-bottom: 14px; }
        .resume-name { font-size: 13px; color: var(--ink); display: flex; align-items: center; gap: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
        .upload-label { display: inline-flex; align-items: center; gap: 6px; border-radius: 8px; border: 1px solid var(--border); padding: 8px 12px; font-size: 12px; font-weight: 500; color: var(--ink); flex-shrink: 0; }
        .upload-label:hover { background: rgba(0,0,0,0.05); }
        .hidden-file-input { position: absolute; width: 1px; height: 1px; overflow: hidden; opacity: 0; }
        .field-hint { font-size: 11px; color: var(--muted-soft); margin: -8px 0 14px; }
        .modal-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .modal-title { font-size: 16px; font-weight: 600; margin: 0; }
        .close-btn { padding: 4px; border-radius: 6px; border: none; background: transparent; color: var(--muted); display: flex; }
        .field-label { display: block; font-size: 12px; font-weight: 500; margin-bottom: 6px; color: var(--muted); }
        .field-input { width: 100%; border-radius: 8px; border: 1px solid var(--border); padding: 9px 12px; font-size: 14px; background: #fff; color: var(--ink); margin-bottom: 16px; }
        .modal-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .btn-cancel { border-radius: 8px; border: 1px solid var(--border); padding: 9px 16px; font-size: 12px; font-weight: 500; background: transparent; color: var(--ink); }
        .btn-save { border-radius: 8px; border: none; padding: 9px 16px; font-size: 12px; font-weight: 500; background: var(--green); color: #fff; }

        /* toast */
        .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 70; display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 11px 18px; font-size: 14px; font-weight: 500; box-shadow: 0 10px 30px rgba(0,0,0,0.2); background: var(--ink); color: #fff; animation: toastIn 260ms ease-out; }

        @media (max-width: 640px) { .nav-hide-sm { display: none; } }
      `}</style>

                <main className="main">
                    {/* ---------- HERO / GREETING ---------- */}
                    <div className="hero-block">
                        <p className="eyebrow font-mono">Flight deck</p>
                        <h1 className="h1 font-display">Welcome back, {profile.name.split(' ')[0]}</h1>
                        <p className="sub">Manage your profile and track saved job opportunities</p>
                    </div>

                    {dashboardLoading ? (
                        <div className="grid-main">
                            <div className="dash-skel" style={{ height: 320 }} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                <div className="dash-skel" style={{ height: 180 }} />
                                <div className="dash-skel" style={{ height: 220 }} />
                            </div>
                        </div>
                    ) : (
                        <div className="grid-main">
                            {/* ---------- PROFILE PANEL ---------- */}
                            <section className="card">
                                <h2 className="panel-title font-display">Profile</h2>
                                <div className="profile-row">
                                    <div className="avatar font-display">{initials}</div>
                                    <div style={{ minWidth: 0 }}>
                                        <h3 className="profile-name">{profile.name}</h3>
                                        <p className="profile-email">{profile.email}</p>
                                    </div>
                                </div>
                                <button onClick={openEdit} className="btn-outline-full focus-ring">
                                    <Pencil size={12} /> Edit profile
                                </button>

                                <div className="stat-grid">
                                    {stats.map((s) => <StatCell key={s.label} {...s} />)}
                                </div>
                            </section>

                            <div className="col-flex">
                                {/* ---------- APPLICATION TRACKING ---------- */}
                                <section className="card">
                                    <div className="panel-header-row">
                                        <h2 className="panel-title font-display" style={{ margin: 0 }}>Applications</h2>
                                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>{applications.length} total</span>
                                    </div>

                                    {applications.length === 0 ? (
                                        <div className="empty-state">
                                            <p className="empty-text">
                                                No applications yet. <Link to="/jobs" style={{ color: '#145C4C', fontWeight: 500, textDecoration: 'underline' }}>Browse open roles</Link>
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="job-list">
                                            {applications.map((app) => {
                                                const appId = app._id || app.id;
                                                const appliedDate = app.appliedAt || app.createdAt;
                                                return (
                                                    <div key={appId} className="job-row" style={{ alignItems: 'flex-start' }}>
                                                        <div className="job-info">
                                                            <h4 className="job-title">{app.title}</h4>
                                                            <p className="job-meta">
                                                                {app.company} <span>•</span>
                                                                <span className="job-meta-loc"><MapPin size={10} />{app.location}</span>
                                                            </p>
                                                            <p className="job-saved font-mono">Applied {appliedDate ? new Date(appliedDate).toLocaleDateString() : ''}</p>
                                                            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                                                                {APPLICATION_STATUSES.map((s) => (
                                                                    <button
                                                                        key={s}
                                                                        onClick={() => changeStatus(appId, s)}
                                                                        className="focus-ring"
                                                                        style={{
                                                                            fontSize: 11, fontWeight: 500, padding: '5px 10px', borderRadius: 999,
                                                                            border: '1px solid ' + (app.status === s ? 'transparent' : 'var(--border)'),
                                                                            background: app.status === s
                                                                                ? (s === 'Rejected' ? 'var(--coral)' : s === 'Offer' ? 'var(--green)' : 'var(--green-soft)')
                                                                                : 'transparent',
                                                                            color: app.status === s
                                                                                ? (s === 'Rejected' || s === 'Offer' ? '#fff' : 'var(--green)')
                                                                                : 'var(--muted)',
                                                                            cursor: 'pointer',
                                                                        }}
                                                                    >
                                                                        {s}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <button onClick={() => deleteApplication(appId)} className="icon-btn focus-ring" title="Remove" style={{ color: '#BD5140' }}>
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </section>

                                {/* ---------- SAVED JOBS ---------- */}
                                <section className="card">
                                    <div className="panel-header-row">
                                        <h2 className="panel-title font-display" style={{ margin: 0 }}>Saved jobs</h2>
                                        <Link to="/jobs" className="view-all-link focus-ring">View all jobs <ChevronRight size={12} /></Link>
                                    </div>

                                    <div className="search-wrap">
                                        <Search size={14} className="search-icon" />
                                        <input
                                            value={query}
                                            onChange={(e) => setQuery(e.target.value)}
                                            placeholder="Filter saved jobs by title, company, or location"
                                            className="search-input focus-ring"
                                        />
                                    </div>

                                    {filteredJobs.length > 0 ? (
                                        <div className="job-list">
                                            {filteredJobs.map((job) => (
                                                <div key={job.id} className="job-row">
                                                    <MatchDial score={job.match} />
                                                    <div className="job-info">
                                                        <h4 className="job-title">{job.title}</h4>
                                                        <p className="job-meta">
                                                            {job.company} <span>•</span>
                                                            <span className="job-meta-loc"><MapPin size={10} />{job.location}</span>
                                                            <span>•</span>{job.level}
                                                        </p>
                                                        <p className="job-saved font-mono">Saved {job.savedAt}</p>
                                                    </div>

                                                    {removingId === job.id ? (
                                                        <div className="confirm-row">
                                                            <span className="confirm-text">Remove?</span>
                                                            <button onClick={() => confirmRemove(job.id)} className="btn-danger-sm focus-ring">Yes</button>
                                                            <button onClick={cancelRemove} className="btn-plain-sm focus-ring">No</button>
                                                        </div>
                                                    ) : (
                                                        <div className="job-actions">
                                                            <button className="icon-btn focus-ring" title="View job" style={{ color: '#145C4C' }}>
                                                                <ExternalLink size={14} />
                                                            </button>
                                                            <button onClick={() => requestRemove(job.id)} className="icon-btn focus-ring" title="Remove from saved" style={{ color: '#BD5140' }}>
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <EmptyState hasQuery={savedJobs.length > 0} />
                                    )}
                                </section>

                                {/* ---------- ACTIVITY LOG ---------- */}
                                <section className="card">
                                    <h2 className="panel-title font-display">Activity log</h2>
                                    <div>
                                        {activity.map((a, i) => {
                                            const Icon = a.icon;
                                            return (
                                                <div key={i} className="activity-row">
                                                    <span className="activity-icon" style={{ background: `${a.tone}1A` }}>
                                                        <Icon size={13} color={a.tone} />
                                                    </span>
                                                    <p className="activity-text">{a.text} {a.bold && <strong style={{ fontWeight: 500 }}>{a.bold}</strong>}</p>
                                                    <span className="activity-time font-mono">{a.time}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>

                                {/* ---------- RECENTLY VIEWED ---------- */}
                                {recentlyViewed.length > 0 && (
                                    <section className="card">
                                        <h2 className="panel-title font-display">Recently viewed</h2>
                                        <div className="job-list">
                                            {recentlyViewed.map((j) => (
                                                <Link key={j.id} to={`/jobs/${j.id}`} className="job-row focus-ring" style={{ textDecoration: 'none' }}>
                                                    <div className="job-info">
                                                        <h4 className="job-title">{j.title}</h4>
                                                        <p className="job-meta">
                                                            {j.company} <span>•</span>
                                                            <span className="job-meta-loc"><MapPin size={10} />{j.location}</span>
                                                        </p>
                                                    </div>
                                                    <ChevronRight size={14} color="var(--muted)" />
                                                </Link>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {/* ---------- JOB ALERTS ---------- */}
                                <section className="card">
                                    <div className="panel-header-row">
                                        <h2 className="panel-title font-display" style={{ margin: 0 }}>Job alerts</h2>
                                        <Link to="/jobs" className="view-all-link focus-ring">Create an alert <ChevronRight size={12} /></Link>
                                    </div>
                                    {jobAlerts.length === 0 ? (
                                        <div className="empty-state">
                                            <p className="empty-text">
                                                No alerts yet. Save a search from <Link to="/jobs" style={{ color: '#145C4C', fontWeight: 500, textDecoration: 'underline' }}>the Jobs page</Link> to get notified about new matches.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="job-list">
                                            {jobAlerts.map((a) => (
                                                <div key={a._id} className="job-row">
                                                    <div className="job-info">
                                                        <h4 className="job-title">{a.label}</h4>
                                                        <p className="job-saved font-mono">Saved {new Date(a.createdAt).toLocaleDateString()}</p>
                                                    </div>
                                                    <button onClick={() => deleteAlert(a._id)} className="icon-btn focus-ring" title="Remove alert" style={{ color: '#BD5140' }}>
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            </div>
                        </div>
                    )}
                </main>

                <footer className="footer">
                    <p className="footer-text">© 2026 JobMatch Copilot. Built for modern recruiting teams.</p>
                </footer>

                {/* ---------- EDIT PROFILE MODAL ---------- */}
                {showEdit && (
                    <div className="modal-overlay" onClick={() => setShowEdit(false)}>
                        <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header-row">
                                <h3 className="modal-title font-display">Edit profile</h3>
                                <button onClick={() => setShowEdit(false)} className="close-btn focus-ring"><X size={16} /></button>
                            </div>

                            <div className="tab-row">
                                <button onClick={() => setEditTab('profile')} className={`tab-btn focus-ring ${editTab === 'profile' ? 'active' : ''}`}>Profile</button>
                                <button onClick={() => setEditTab('resume')} className={`tab-btn focus-ring ${editTab === 'resume' ? 'active' : ''}`}>Resume</button>
                                <button onClick={() => setEditTab('security')} className={`tab-btn focus-ring ${editTab === 'security' ? 'active' : ''}`}>Security</button>
                            </div>

                            {editTab === 'profile' && (
                                <>
                                    <label className="field-label">Name</label>
                                    <input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} className="field-input focus-ring" />
                                    <label className="field-label">Email</label>
                                    <input value={draft.email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} className="field-input focus-ring" />
                                </>
                            )}

                            {editTab === 'resume' && (
                                <>
                                    <label className="field-label">Current resume</label>
                                    <div className="resume-row">
                                        <span className="resume-name"><FileText size={14} style={{ flexShrink: 0, color: 'var(--muted)' }} />{resumeName || 'No resume uploaded'}</span>
                                        <label className="upload-label focus-ring">
                                            <UploadCloud size={13} /> Replace
                                            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden-file-input" />
                                        </label>
                                    </div>
                                    <p className="field-hint">PDF or Word, up to 5MB. Recruiters see your most recently saved version.</p>
                                </>
                            )}

                            {editTab === 'security' && (
                                <>
                                    <label className="field-label">Current password</label>
                                    <input type="password" value={passwordForm.current} onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))} className="field-input focus-ring" placeholder="••••••••" />
                                    <label className="field-label">New password</label>
                                    <input type="password" value={passwordForm.next} onChange={(e) => setPasswordForm((p) => ({ ...p, next: e.target.value }))} className="field-input focus-ring" placeholder="At least 8 characters" />
                                    <label className="field-label">Confirm new password</label>
                                    <input type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))} className="field-input focus-ring" placeholder="Re-enter new password" />
                                    <p className="field-hint">Leave these blank if you don't want to change your password.</p>
                                </>
                            )}

                            <div className="modal-actions">
                                <button onClick={() => setShowEdit(false)} className="btn-cancel focus-ring">Cancel</button>
                                <button onClick={saveEdit} className="btn-save focus-ring">Save changes</button>
                            </div>
                        </div>
                    </div>
                )}

                <Toast toast={toast} />
            </div>
        </div>
    );
}

function StatCell({ label, value }) {
    const count = useCountUp(value);
    return (
        <div className="stat-cell">
            <div className="stat-value font-mono">{count}</div>
            <div className="stat-label">{label}</div>
        </div>
    );
}

function EmptyState({ hasQuery }) {
    return (
        <div className="empty-state">
            <Radar size={22} color="#9AA0AC" />
            <p className="empty-text">
                {hasQuery ? 'No saved jobs match that filter.' : (
                    <>No saved jobs yet. <Link to="/jobs" style={{ color: '#145C4C', fontWeight: 500, textDecoration: 'underline' }}>Start exploring</Link></>
                )}
            </p>
        </div>
    );
}

export default Dashboard;