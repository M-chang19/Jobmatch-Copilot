import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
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
        /* Remove duplicated design tokens and just use index.css classes */
        .subpage-main { max-width: 1152px; margin: 0 auto; padding: 64px 28px 80px; }
        .subpage-main.contained { max-width: 1152px; }
        
        .subpage-head { max-width: 640px; margin-bottom: 40px; position: relative; }
        .subpage-head h1 { font-size: clamp(2.4rem, 4vw, 3.6rem); font-weight: 700; margin: 0; color: #fff; line-height: 1.1; letter-spacing: -0.02em; }
        
        .back-link { display: inline-flex; align-items: center; gap: 8px; font-size: 0.95rem; color: var(--muted); margin-bottom: 24px; font-weight: 500; transition: color 150ms ease; }
        .back-link:hover { color: var(--text); }
        .back-link::before { content: '←'; transition: transform 150ms ease; }
        .back-link:hover::before { transform: translateX(-4px); }

        .footer { border-top: 1px solid var(--border-subtle); margin-top: 40px; }
        .footer-text { max-width: 1152px; margin: 0 auto; padding: 32px 28px; font-size: 0.9rem; color: var(--muted); }
      `}</style>

                <motion.main className={`subpage-main ${contained ? 'contained' : ''}`} variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <Link to="/" className="back-link focus-ring">Back to home</Link>
                    <div className="subpage-head">
                        {eyebrow && <p className="eyebrow font-mono">{eyebrow}</p>}
                        <h1 className="font-display">{title}</h1>
                    </div>
                    {children}
                </motion.main>

                <footer className="footer">
                    <p className="footer-text">© 2026 JobMatch Copilot.</p>
                </footer>
            </div>
        </div>
    );
}
