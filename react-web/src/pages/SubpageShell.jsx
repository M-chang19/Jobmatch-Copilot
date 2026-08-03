import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';

const pageVariants = {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: 'easeIn' } },
};

export default function SubpageShell({ eyebrow, title, children, contained }) {
    return (
        <div className="shell-root">
            <Sidebar />
            <div className="jmc shell-content">
                <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .jmc {
          --bg: #08101e;
          --surface: rgba(255,255,255,0.06);
          --surface-soft: rgba(255,255,255,0.04);
          --surface-strong: rgba(255,255,255,0.12);
          --text: #eef4ff;
          --muted: #91a7c5;
          --muted-soft: #8aa0ba;
          --primary: #5b7cff;
          --primary-2: #4de2ff;
          --accent: #66ffcb;
          --border: rgba(255,255,255,0.14);
          --shadow: 0 28px 90px rgba(0,0,0,0.24);
          min-height: 100vh; width: 100%; background: linear-gradient(180deg, #08121c 0%, #060910 100%); color: var(--text);
          font-family: 'Inter', sans-serif; box-sizing: border-box;
        }
        .jmc *, .jmc *::before, .jmc *::after { box-sizing: border-box; }
        .jmc a { text-decoration: none; color: inherit; }
        .jmc button { font-family: inherit; cursor: pointer; }
        .jmc input, .jmc textarea { font-family: inherit; }
        .jmc ::selection { background: rgba(79,219,255,0.16); }
        .jmc .focus-ring:focus-visible { outline: 2px solid rgba(79,219,255,0.85); outline-offset: 3px; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }

        .subpage-main { max-width: 1152px; margin: 0 auto; padding: 64px 28px 80px; }
        .subpage-main.contained { max-width: 1152px; }
        .shell-root { display: flex; min-height: 100vh; background: #0B0B0C; }
        .shell-content { flex: 1; min-width: 0; }
        .subpage-head { max-width: 640px; margin-bottom: 40px; }
        .eyebrow { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.18em; color: var(--primary); margin: 0 0 16px; }
        .subpage-head h1 { font-size: clamp(2.4rem, 4vw, 3.6rem); font-weight: 700; margin: 0; color: #fff; }
        .back-link { display: inline-flex; align-items: center; gap: 8px; font-size: 0.95rem; color: var(--muted); margin-bottom: 22px; }
        .back-link:hover { color: var(--primary); }

        .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
        @media (max-width: 850px) { .grid-3 { grid-template-columns: 1fr; } }

        .job-skel { border-radius: 20px; height: 190px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); }
        .jobs-filter-bar { display: flex; gap: 14px; margin-bottom: 28px; flex-wrap: wrap; }
        .search-wrap { position: relative; flex: 1; min-width: 220px; }
        .search-icon { position: absolute; left: 18px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
        .search-input { width: 100%; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); padding: 12px 18px 12px 44px; font-size: 0.95rem; background: rgba(255,255,255,0.05); color: #fff; }
        .search-input::placeholder { color: rgba(255,255,255,0.62); }
        .level-select { border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); padding: 12px 18px; font-size: 0.95rem; background: rgba(255,255,255,0.05); color: #fff; min-width: 170px; }
        .jobs-empty { text-align: center; padding: 42px 20px; border-radius: 20px; border: 1px dashed rgba(255,255,255,0.16); color: var(--muted); font-size: 0.95rem; }

        .job-card { text-align: left; border-radius: 20px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); padding: 24px; display: flex; flex-direction: column; transition: transform 180ms ease, box-shadow 180ms ease; }
        .job-card:hover { transform: translateY(-3px); box-shadow: 0 20px 42px rgba(0,0,0,0.18); }
        .job-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 18px; }
        .job-card h3 { font-size: 1.05rem; font-weight: 700; margin: 0; color: #fff; }
        .job-card-meta { font-size: 0.95rem; color: var(--muted); margin: 6px 0 0; }
        .job-card-desc { font-size: 0.95rem; color: var(--muted); margin: 0 0 18px; flex: 1; }
        .job-card-details { min-width: 0; }
        .btn-alert { white-space: nowrap; padding: 10px 18px; }
        .job-card-foot { display: flex; flex-wrap: wrap; gap: 16px; font-size: 0.9rem; color: var(--muted); padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08); }

        .field-input { width: 100%; border-radius: 16px; border: 1px solid rgba(255,255,255,0.14); padding: 14px 16px; font-size: 0.95rem; background: rgba(255,255,255,0.05); color: #fff; }
        textarea.field-input { resize: none; }

        .dial { position: relative; flex-shrink: 0; }
        .dial-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }

        .modal-overlay { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(3,7,15,0.75); }
        .modal-box { width: 100%; max-width: 432px; border-radius: 22px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.05); padding: 26px; box-shadow: 0 28px 80px rgba(0,0,0,0.24); }
        .modal-box-lg { max-width: 520px; max-height: 85vh; overflow-y: auto; }
        .modal-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
        .feature-modal-head { display: flex; align-items: center; gap: 12px; }
        .feature-icon-badge { display: flex; align-items: center; justify-content: center; width: 42px; height: 42px; border-radius: 14px; background: rgba(77,226,255,0.14); }
        .modal-title { font-size: 1.05rem; font-weight: 700; margin: 0; color: #fff; }
        .job-modal-company { font-size: 0.95rem; color: var(--muted); margin: 2px 0 0; }
        .close-btn { padding: 6px; border-radius: 10px; border: none; background: rgba(255,255,255,0.06); color: var(--muted); display: flex; flex-shrink: 0; }
        .body-text { font-size: 0.95rem; color: #fff; line-height: 1.68; }
        .benefit-list { list-style: none; margin: 0 0 20px; padding: 0; display: flex; flex-direction: column; gap: 10px; }
        .benefit-item { display: flex; align-items: flex-start; gap: 10px; font-size: 0.95rem; }
        .learn-more { display: inline-flex; align-items: center; gap: 6px; font-size: 0.9rem; font-weight: 600; color: var(--primary); }
        .how-box { border-radius: 16px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); padding: 18px; margin-bottom: 18px; }
        .best-for { font-size: 0.85rem; color: var(--muted-soft); margin: 0; }
        .job-meta-row { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; font-size: 0.9rem; color: var(--muted); }
        .job-meta-loc { display: inline-flex; align-items: center; gap: 6px; }
        .modal-actions { display: flex; gap: 12px; justify-content: flex-end; }
        .btn-cancel { border-radius: 16px; border: 1px solid rgba(255,255,255,0.14); padding: 11px 18px; font-size: 0.9rem; font-weight: 600; background: rgba(255,255,255,0.05); color: #fff; }
        .btn-save { border-radius: 16px; border: none; padding: 11px 18px; font-size: 0.9rem; font-weight: 700; background: linear-gradient(135deg, var(--primary), var(--primary-2)); color: #fff; }

        @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
        .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 70; display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 12px 20px; font-size: 0.95rem; font-weight: 600; box-shadow: 0 18px 45px rgba(0,0,0,0.28); background: rgba(7,15,30,0.95); color: #fff; animation: toastIn 260ms ease-out; }

        .footer { border-top: 1px solid rgba(255,255,255,0.08); }
        .footer-text { max-width: 1152px; margin: 0 auto; padding: 28px 24px; font-size: 0.95rem; color: var(--muted); }
      `}</style>

                <motion.main className={`subpage-main ${contained ? 'contained' : ''}`} variants={pageVariants} initial="initial" animate="animate" exit="exit">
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
