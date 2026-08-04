import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Send, Briefcase, DollarSign } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import { addApplication } from '../stores/applicationsStore.js';
import { api, MatchDial, Toast, MockFeatureModal, MockJobModal, pageVariants, cardVariants, fadeUp, stagger, features, steps } from './SharedUI.jsx';

export default function HomePage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [jobQuery, setJobQuery] = useState('');
    const [levelFilter, setLevelFilter] = useState('All levels');
    const [selectedJob, setSelectedJob] = useState(null);
    const [selectedFeature, setSelectedFeature] = useState(null);
    const [toast, setToast] = useState(null);
    const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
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
            console.error('Apply failed:', err);
            fireToast('Something went wrong — please try again');
        } finally {
            setSelectedJob(null);
        }
    };

    const handleContactSubmit = () => {
        if (!contactForm.name || !contactForm.email) {
            fireToast('Add your name and email first');
            return;
        }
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
        <div className="shell-root">
            <Sidebar />
            <div className="jmc shell-content">
                <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .jmc {
          --bg: #08101e;
          --surface: rgba(255,255,255,0.06);
          --surface-strong: rgba(255,255,255,0.12);
          --surface-soft: rgba(255,255,255,0.04);
          --text: #eef4ff;
          --muted: #91a7c5;
          --muted-soft: #8aa0ba;
          --primary: #5b7cff;
          --primary-2: #4de2ff;
          --accent: #66ffcb;
          --border: rgba(255,255,255,0.14);
          --shadow: 0 30px 90px rgba(0,0,0,0.28);
          min-height: 100vh;
          width: 100%;
          background: linear-gradient(180deg, #08121c 0%, #060910 100%);
          color: var(--text);
          font-family: 'Inter', sans-serif;
          box-sizing: border-box;
        }
        .jmc *, .jmc *::before, .jmc *::after { box-sizing: border-box; }
        .jmc a { text-decoration: none; color: inherit; }
        .jmc button { font-family: inherit; cursor: pointer; }
        .jmc input, .jmc textarea { font-family: inherit; }
        .jmc ::selection { background: rgba(79,219,255,0.16); }
        .jmc .focus-ring:focus-visible { outline: 2px solid rgba(79,219,255,0.85); outline-offset: 3px; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }

        .shell-root { display: flex; min-height: 100vh; background: #0B0B0C; }
        .shell-content { flex: 1; min-width: 0; }
        .pass-annotation { margin-bottom: 2px; color: var(--muted); }
        .punch-top { top: -9px; }
        .punch-bottom { bottom: -9px; }
        .panel-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 40px; gap: 16px; flex-wrap: wrap; }
        .panel-header-row .section-head { margin-bottom: 0; }
        .feature-card .eyebrow { color: var(--muted); margin-bottom: 0.6rem; }
        .feature-eyebrow { color: var(--muted); margin-bottom: 0.6rem; }
        .job-card-meta-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .text-muted { color: var(--muted); }
        .mb-0 { margin-bottom: 0; }
        .mb-14 { margin-bottom: 14px; }

        @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes riseIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseBg { 0%,100% { opacity: 1; } 50% { opacity: 0.6; } }
        .rise { animation: riseIn 500ms ease-out both; }
        @media (prefers-reduced-motion: reduce) { .jmc * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }

        .header { position: sticky; top: 0; z-index: 40; background: rgba(8, 14, 24, 0.88); backdrop-filter: blur(16px); border-bottom: 1px solid rgba(255,255,255,0.08); }
        .nav { max-width: 1152px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 18px 24px; gap: 16px; flex-wrap: wrap; }
        .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; color: #ffffff; }
        .brand-icon { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 12px; background: linear-gradient(135deg, var(--primary), var(--primary-2)); color: #060b14; flex-shrink: 0; font-weight: 700; }
        .brand-sub { color: var(--muted); font-weight: 500; }
        .nav-center { display: flex; align-items: center; gap: 28px; font-size: 14px; color: var(--muted); }
        .nav-center a { transition: color 170ms ease; }
        .nav-center a:hover { color: var(--text); }
        .nav-right { display: flex; align-items: center; gap: 14px; font-size: 14px; }
        .link-muted { color: var(--muted); font-size: 13px; }
        .link-muted:hover { color: var(--text); }
        .link-active { color: var(--primary); font-weight: 600; font-size: 13px; }
        .user-chip { font-size: 12px; color: var(--muted); }
        .btn-logout { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); padding: 9px 16px; font-size: 12px; font-weight: 500; background: rgba(255,255,255,0.05); color: var(--text); transition: background 150ms; }
        .btn-logout:hover { background: rgba(255,255,255,0.1); }
        .btn-signup { border-radius: 999px; padding: 10px 20px; font-size: 13px; font-weight: 700; background: linear-gradient(135deg, var(--primary), var(--primary-2)); color: #fff; }

        @media (max-width: 850px) { .nav-center { display: none; } }
        @media (max-width: 600px) { .nav-hide-sm { display: none; } }

        .hero { max-width: 1152px; margin: 0 auto; padding: 68px 24px 88px; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 56px; align-items: center; }
        @media (max-width: 900px) { .hero { grid-template-columns: 1fr; padding-top: 40px; padding-bottom: 64px; } }
        .hero h1 { font-size: clamp(3rem, 4vw, 4.6rem); font-weight: 700; line-height: 1.02; letter-spacing: -0.04em; margin: 0 0 20px; color: #ffffff; }
        .hero-sub { font-size: 1rem; color: var(--muted); max-width: 520px; margin: 0 0 32px; }
        .hero-actions { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
        .btn-primary { display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; padding: 14px 24px; font-size: 0.95rem; font-weight: 700; background: linear-gradient(135deg, var(--primary), var(--primary-2)); color: #fff; transition: transform 180ms ease, box-shadow 180ms ease; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 20px 40px rgba(91,124,255,0.28); }
        .btn-outline { display: inline-flex; align-items: center; justify-content: center; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16); padding: 14px 24px; font-size: 0.95rem; font-weight: 600; background: rgba(255,255,255,0.04); color: #fff; transition: transform 180ms ease, background 180ms ease; }
        .btn-outline:hover { transform: translateY(-2px); background: rgba(255,255,255,0.08); }

        .pass { border-radius: 24px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.05); box-shadow: 0 18px 44px rgba(0,0,0,0.16); overflow: hidden; display: flex; }
        .pass-main { flex: 1; padding: 28px; }
        .pass-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; gap: 12px; }
        .pass-title { font-size: 15px; font-weight: 700; margin: 0; color: #fff; }
        .pass-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 10px; text-transform: uppercase; padding: 5px 12px; border-radius: 999px; background: rgba(77, 226, 255, 0.14); color: var(--primary-2); white-space: nowrap; }
        .pass-dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; }
        .pass-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .pass-stat { border-radius: 14px; border: 1px solid rgba(255,255,255,0.08); padding: 18px 16px; background: rgba(255,255,255,0.04); }
        .pass-stat-value { font-size: 20px; font-weight: 700; margin: 0; color: #fff; }
        .pass-stat-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: var(--muted); margin-top: 4px; }
        .pass-stub { position: relative; width: 122px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; border-left: 1px dashed rgba(255,255,255,0.1); padding: 28px 14px; }
        .punch { position: absolute; left: -10px; width: 18px; height: 18px; border-radius: 999px; background: var(--bg); border: 1px solid rgba(255,255,255,0.12); }
        .pass-stub-label { font-size: 10px; text-transform: uppercase; text-align: center; line-height: 1.3; color: var(--muted); }

        .section { max-width: 1152px; margin: 0 auto; padding: 80px 24px; }
        .section-alt { border-top: 1px solid rgba(255,255,255,0.08); border-bottom: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.03); }
        .section-head { max-width: 520px; margin-bottom: 36px; }
        .section-head h2 { font-size: clamp(2.1rem, 3vw, 3rem); font-weight: 700; letter-spacing: -0.04em; margin: 0; color: #fff; }

        .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
        @media (max-width: 850px) { .grid-3 { grid-template-columns: 1fr; } }

        .feature-card { text-align: left; border-radius: 20px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.05); padding: 28px; transition: transform 180ms ease, box-shadow 180ms ease; }
        .feature-card:hover { transform: translateY(-4px); box-shadow: 0 18px 40px rgba(0,0,0,0.18); }
        .feature-icon-badge { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 14px; background: rgba(77, 226, 255, 0.14); margin-bottom: 18px; }
        .feature-card h3 { font-size: 1.05rem; font-weight: 700; margin: 0 0 10px; color: #fff; }
        .feature-card p.body-text { color: var(--muted); font-size: 0.95rem; margin: 0 0 16px; }
        .learn-more { display: inline-flex; align-items: center; gap: 6px; font-size: 0.9rem; font-weight: 600; color: var(--primary); }

        .step { padding-left: 2px; }
        .step-num { display: block; font-size: 34px; font-weight: 700; margin-bottom: 14px; color: transparent; -webkit-text-stroke: 1px rgba(91,124,255,0.65); }
        .step h3 { font-size: 1rem; font-weight: 700; margin: 0 0 10px; color: #fff; }
        .step p { font-size: 0.95rem; color: var(--muted); margin: 0; }

        .job-skel { border-radius: 20px; height: 190px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); animation: pulseBg 1.6s ease-in-out infinite; }

        .jobs-filter-bar { display: flex; gap: 14px; margin-bottom: 28px; flex-wrap: wrap; }
        .search-wrap { position: relative; flex: 1; min-width: 220px; }
        .search-icon { position: absolute; left: 18px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
        .search-input { width: 100%; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); padding: 12px 18px 12px 44px; font-size: 0.95rem; background: rgba(255,255,255,0.05); color: var(--text); }
        .search-input::placeholder { color: rgba(255,255,255,0.58); }
        .level-select { border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); padding: 12px 18px; font-size: 0.95rem; background: rgba(255,255,255,0.05); color: var(--text); min-width: 160px; }
        .jobs-empty { text-align: center; padding: 42px 20px; border-radius: 20px; border: 1px dashed rgba(255,255,255,0.15); color: var(--muted); font-size: 0.95rem; }

        .job-card { text-align: left; border-radius: 20px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); padding: 24px; display: flex; flex-direction: column; transition: transform 180ms ease, box-shadow 180ms ease; }
        .job-card:hover { transform: translateY(-4px); box-shadow: 0 18px 38px rgba(0,0,0,0.18); }
        .job-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 18px; }
        .job-card h3 { font-size: 1.05rem; font-weight: 700; margin: 0; color: #fff; }
        .job-card-meta { font-size: 0.9rem; color: var(--muted); margin: 6px 0 0; }
        .job-card-desc { font-size: 0.95rem; color: var(--muted); margin: 0 0 18px; flex: 1; }
        .job-card-foot { display: flex; align-items: center; gap: 16px; font-size: 0.88rem; color: var(--muted); padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08); }

        .contact-section { padding: 0; }
        .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 46px; }
        @media (max-width: 850px) { .contact-grid { grid-template-columns: 1fr; } }
        .contact-email { display: flex; align-items: center; gap: 10px; margin-top: 24px; font-size: 0.95rem; color: var(--primary); }
        .contact-form-card { border-radius: 22px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.05); padding: 28px; display: flex; flex-direction: column; gap: 16px; }
        .field-input { width: 100%; border-radius: 16px; border: 1px solid rgba(255,255,255,0.14); padding: 14px 16px; font-size: 0.95rem; background: rgba(255,255,255,0.05); color: var(--text); }
        .field-input::placeholder { color: rgba(255,255,255,0.6); }
        textarea.field-input { resize: none; }

        .footer { border-top: 1px solid rgba(255,255,255,0.08); }
        .footer-text { max-width: 1152px; margin: 0 auto; padding: 28px 24px; font-size: 0.95rem; color: var(--muted); }

        .dial { position: relative; flex-shrink: 0; }
        .dial-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }

        .modal-overlay { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(3,7,15,0.75); }
        .modal-box { width: 100%; max-width: 384px; border-radius: 22px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.05); padding: 24px; box-shadow: 0 28px 80px rgba(0,0,0,0.25); }
        .modal-box-lg { max-width: 500px; max-height: 85vh; overflow-y: auto; }
        .modal-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
        .feature-modal-head { display: flex; align-items: center; gap: 12px; }
        .feature-icon-badge { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; background: rgba(77,226,255,0.14); }
        .modal-title { font-size: 1.05rem; font-weight: 700; margin: 0; color: #fff; }
        .job-modal-company { font-size: 0.95rem; color: var(--muted); margin: 2px 0 0; }
        .close-btn { padding: 6px; border-radius: 10px; border: none; background: rgba(255,255,255,0.06); color: var(--muted); display: flex; flex-shrink: 0; }
        .body-text { font-size: 0.95rem; color: var(--text); line-height: 1.7; }
        .benefit-list { list-style: none; margin: 0 0 20px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
        .benefit-item { display: flex; align-items: flex-start; gap: 10px; font-size: 0.95rem; }
        .learn-more { display: inline-flex; align-items: center; gap: 6px; font-size: 0.9rem; font-weight: 600; color: var(--primary); }
        .how-box { border-radius: 16px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); padding: 18px; margin-bottom: 18px; }
        .best-for { font-size: 0.85rem; color: var(--muted-soft); margin: 0; }
        .job-meta-row { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; font-size: 0.9rem; color: var(--muted); }
        .job-meta-loc { display: inline-flex; align-items: center; gap: 6px; }
        .modal-actions { display: flex; gap: 12px; justify-content: flex-end; }
        .btn-cancel { border-radius: 16px; border: 1px solid rgba(255,255,255,0.14); padding: 11px 18px; font-size: 0.9rem; font-weight: 600; background: rgba(255,255,255,0.05); color: var(--text); }
        .btn-save { border-radius: 16px; border: none; padding: 11px 18px; font-size: 0.9rem; font-weight: 700; background: linear-gradient(135deg, var(--primary), var(--primary-2)); color: #fff; }

        .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 70; display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 12px 20px; font-size: 0.95rem; font-weight: 600; box-shadow: 0 18px 45px rgba(0,0,0,0.28); background: rgba(7, 15, 30, 0.95); color: #fff; animation: toastIn 260ms ease-out; }
      `}</style>

                <header className="header">
                    <nav className="nav">
                        <div className="brand">
                            <span className="brand-icon">JM</span>
                            JobMatch <span className="brand-sub">Copilot</span>
                        </div>
                        <div className="nav-center">
                            <a href="#features">Features</a>
                            <a href="#how-it-works">How it works</a>
                            <a href="#jobs">Jobs</a>
                            <a href="#contact">Contact</a>
                        </div>
                        <div className="nav-right">
                            {user ? (
                                <>
                                    <span className="user-chip">Signed in as {user.name || user.email}</span>
                                    <button onClick={handleLogout} className="btn-logout focus-ring">Logout</button>
                                </>
                            ) : (
                                <Link to="/login" className="btn-signup focus-ring">Login</Link>
                            )}
                        </div>
                    </nav>
                </header>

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

                    <motion.div variants={fadeUp} initial="initial" animate="animate" transition={{ delay: 0.15 }}>
                        <Link to="/dashboard" className="pass focus-ring">
                            <div className="pass-main">
                                <div className="pass-header-row">
                                    <div>
                                        <p className="eyebrow font-mono pass-annotation">Boarding pass</p>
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
                                <span className="punch punch-top" />
                                <span className="punch punch-bottom" />
                                <MatchDial score={92} size={52} />
                                <p className="pass-stub-label font-mono">Interview<br />readiness</p>
                            </div>
                        </Link>
                    </motion.div>
                </section>

                <main>
                    <section id="features" className="section">
                        <div className="section-head">
                            <p className="eyebrow font-mono text-muted">Capabilities</p>
                            <h2 className="font-display">Why this app is ready for growth</h2>
                        </div>
                        <motion.div className="grid-3" variants={stagger} initial="initial" animate="animate">
                            {features.map((feature, i) => {
                                const Icon = feature.icon;
                                return (
                                    <motion.button key={feature.title} custom={i} variants={cardVariants} onClick={() => setSelectedFeature(feature)} className="feature-card focus-ring">
                                        <span className="feature-icon-badge"><Icon size={18} color="#145C4C" /></span>
                                        <p className="eyebrow font-mono feature-eyebrow">{feature.category}</p>
                                        <h3 className="font-display">{feature.title}</h3>
                                        <p className="body-text">{feature.description}</p>
                                        <span className="learn-more">Learn more <ArrowRight size={12} /></span>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    </section>

                    <section id="how-it-works" className="section-alt">
                        <div className="section">
                            <div className="section-head">
                                <p className="eyebrow font-mono text-muted">Process</p>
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

                    <section id="jobs" className="section">
                        <div className="panel-header-row">
                            <div className="section-head">
                                <p className="eyebrow font-mono text-muted">Open roles</p>
                                <h2 className="font-display">Available roles</h2>
                            </div>
                            <Link to="/jobs" className="btn-outline focus-ring">See all jobs <ArrowRight size={14} /></Link>
                        </div>

                        <div className="jobs-filter-bar">
                            <div className="search-wrap">
                                <input
                                    value={jobQuery}
                                    onChange={(e) => setJobQuery(e.target.value)}
                                    placeholder="Search by title, company, or location"
                                    className="search-input focus-ring"
                                />
                            </div>
                            <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="level-select focus-ring">
                                {levelOptions.map((level) => <option key={level} value={level}>{level}</option>)}
                            </select>
                        </div>

                        {loading ? (
                            <div className="grid-3">
                                {[0, 1, 2].map((i) => <div key={i} className="job-skel" />)}
                            </div>
                        ) : filteredJobs.length === 0 ? (
                            <div className="jobs-empty">No roles match your search. Try a different keyword or level.</div>
                        ) : (
                            <motion.div className="grid-3" variants={stagger} initial="initial" animate="animate">
                                {filteredJobs.slice(0, 3).map((job, i) => (
                                    <motion.button key={job.id} custom={i} variants={cardVariants} onClick={() => setSelectedJob(job)} className="job-card focus-ring">
                                        <div className="job-card-top">
                                            <div className="job-card-details">
                                                <h3 className="font-display">{job.title}</h3>
                                                <p className="job-card-meta job-card-meta-row">
                                                    {job.company} • {job.location}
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

                    <section id="contact" className="section-alt contact-section">
                        <div className="section contact-grid">
                            <div>
                                <p className="eyebrow font-mono text-muted">Contact</p>
                                <h2 className="font-display mb-14">Ready to bring this experience to life?</h2>
                                <p className="hero-sub mb-0">Use this foundation for a polished hiring platform, recruiter dashboard, or AI assistant.</p>
                                <div className="contact-email"><Mail size={15} /> hello@jobmatchcopilot.dev</div>
                            </div>

                            <div className="contact-form-card">
                                <input value={contactForm.name} onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))} placeholder="Your name" className="field-input focus-ring" />
                                <input value={contactForm.email} onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))} placeholder="Your email" type="email" className="field-input focus-ring" />
                                <textarea value={contactForm.message} onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))} placeholder="Tell us about your idea" rows={4} className="field-input focus-ring" />
                                <button onClick={handleContactSubmit} className="btn-primary focus-ring">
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
