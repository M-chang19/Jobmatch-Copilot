import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plane, Home as HomeIcon, Briefcase, LayoutGrid, Bell, User, LogOut, Wrench, MessageSquare, Globe, Users } from 'lucide-react';
import { AuthContext } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
    { to: '/',                    label: 'Home',          icon: HomeIcon,  match: (p) => p === '/' },
    { to: '/network',             label: 'Network',       icon: Users,     match: (p) => p.startsWith('/network') },
    { to: '/jobs',                label: 'Jobs',          icon: Briefcase, match: (p) => p.startsWith('/jobs') },
    { to: '/messages',            label: 'Messages',      icon: MessageSquare, match: (p) => p.startsWith('/messages') },
    { to: '/p/me',                label: 'My Profile',    icon: Globe,     match: (p) => p.startsWith('/p/') },
    { to: '/categories',          label: 'Categories',    icon: LayoutGrid,match: (p) => p.startsWith('/categories') },
    { to: '/tools/resume-builder',label: 'Tools',         icon: Wrench,    match: (p) => p.startsWith('/tools') },
    { to: '/notifications',       label: 'Alerts',        icon: Bell,      match: (p) => p.startsWith('/notifications') },
    { to: '/dashboard',           label: 'Dashboard',     icon: User,      match: (p) => p.startsWith('/dashboard') },
];

export default function Sidebar() {
    const authValue = (AuthContext ? useContext(AuthContext) : null) || {};
    const user      = authValue.user || null;
    const logout    = typeof authValue.logout === 'function' ? authValue.logout : () => {};
    const { pathname } = useLocation();
    const navigate  = useNavigate();
    const handleLogout = () => { logout(); navigate('/'); };
    const initials  = (user?.name || 'U').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

    return (
        <aside className="sb-root">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

        /* ── Sidebar Shell ── */
        .sb-root {
          width: 240px; min-width: 240px;
          position: fixed; left: 0; top: 0; bottom: 0; z-index: 40;
          overflow-y: auto; overflow-x: hidden;
          background: rgba(5,9,15,0.90);
          backdrop-filter: blur(24px) saturate(160%);
          -webkit-backdrop-filter: blur(24px) saturate(160%);
          border-right: 1px solid rgba(255,255,255,0.07);
          display: flex; flex-direction: column;
          padding: 22px 14px 20px;
          font-family: 'Inter', sans-serif;
          box-sizing: border-box;
        }
        .sb-root::before {
          content: '';
          position: absolute; inset: 0; z-index: -1;
          background:
            radial-gradient(ellipse 120% 60% at 50% 0%, rgba(91,124,255,0.13) 0%, transparent 60%),
            radial-gradient(ellipse 80% 40% at 50% 100%, rgba(77,226,255,0.07) 0%, transparent 55%);
          pointer-events: none;
        }
        .sb-root * { box-sizing: border-box; }
        .sb-root a { text-decoration: none; color: inherit; }

        /* ── Brand ── */
        .sb-brand {
          display: flex; align-items: center; gap: 10px;
          padding: 6px 8px 20px;
          margin-bottom: 10px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          color: #fff; font-weight: 700; font-size: 14.5px;
          transition: opacity 160ms ease;
        }
        .sb-brand:hover { opacity: 0.85; }

        .sb-brand-icon {
          display: flex; align-items: center; justify-content: center;
          width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0;
          background: linear-gradient(135deg, #5b7cff, #4de2ff);
          color: #060b14; font-weight: 700;
          box-shadow: 0 6px 20px rgba(91,124,255,0.4);
          animation: sbIconPulse 4s ease-in-out infinite;
        }
        @keyframes sbIconPulse {
          0%,100% { box-shadow: 0 6px 20px rgba(91,124,255,0.4); }
          50%      { box-shadow: 0 6px 28px rgba(77,226,255,0.5); }
        }
        .sb-brand-sub { color: rgba(255,255,255,0.50); font-weight: 500; }

        /* ── Nav ── */
        .sb-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; margin-top: 6px; }

        .sb-link {
          display: flex; align-items: center; gap: 11px;
          padding: 11px 13px; border-radius: 13px;
          font-size: 13.5px; font-weight: 600;
          color: rgba(255,255,255,0.55);
          transition: background 180ms ease, color 180ms ease, transform 180ms ease;
          position: relative; overflow: hidden;
        }
        .sb-link::before {
          content: '';
          position: absolute; inset: 0; border-radius: 13px;
          background: linear-gradient(135deg, rgba(91,124,255,0.18), rgba(77,226,255,0.10));
          opacity: 0;
          transition: opacity 200ms ease;
        }
        .sb-link:hover { color: #fff; transform: translateX(3px); }
        .sb-link:hover::before { opacity: 1; }

        .sb-link.active {
          color: #fff;
          background: linear-gradient(135deg, rgba(91,124,255,0.22), rgba(77,226,255,0.12));
          border: 1px solid rgba(77,226,255,0.2);
          box-shadow: 0 4px 18px rgba(77,226,255,0.08), inset 0 0 0 1px rgba(77,226,255,0.06);
        }
        .sb-link.active::before { opacity: 0; }

        .sb-link-icon {
          display: flex; align-items: center; justify-content: center;
          width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
          transition: transform 200ms cubic-bezier(0.34,1.56,0.64,1), background 200ms ease;
        }
        .sb-link:hover .sb-link-icon { transform: scale(1.15); }
        .sb-link.active .sb-link-icon {
          background: rgba(77,226,255,0.18);
          box-shadow: 0 0 12px rgba(77,226,255,0.2);
        }

        .sb-active-dot {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          width: 6px; height: 6px; border-radius: 50%;
          background: linear-gradient(135deg, #5b7cff, #4de2ff);
          box-shadow: 0 0 8px rgba(77,226,255,0.6);
          animation: dotPulse 2s ease-in-out infinite;
        }
        @keyframes dotPulse {
          0%,100% { opacity: 1; box-shadow: 0 0 8px rgba(77,226,255,0.6); }
          50%      { opacity: 0.6; box-shadow: 0 0 14px rgba(77,226,255,0.9); }
        }

        /* ── Footer ── */
        .sb-footer {
          border-top: 1px solid rgba(255,255,255,0.07);
          padding-top: 16px;
          display: flex; flex-direction: column; gap: 10px;
          margin-top: 8px;
        }

        .sb-user {
          display: flex; align-items: center; gap: 11px;
          padding: 8px 10px; border-radius: 13px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
        }
        .sb-avatar {
          width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, rgba(91,124,255,0.4), rgba(77,226,255,0.3));
          color: #fff; font-size: 11px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 0 2px rgba(77,226,255,0.3), 0 4px 12px rgba(77,226,255,0.15);
          animation: avatarRing 3s ease-in-out infinite;
        }
        @keyframes avatarRing {
          0%,100% { box-shadow: 0 0 0 2px rgba(77,226,255,0.3), 0 4px 12px rgba(77,226,255,0.15); }
          50%      { box-shadow: 0 0 0 3px rgba(77,226,255,0.5), 0 4px 16px rgba(77,226,255,0.25); }
        }
        .sb-user-name {
          font-size: 12.5px; font-weight: 600; color: rgba(255,255,255,0.9);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .sb-user-role { font-size: 11px; color: rgba(255,255,255,0.38); }

        .sb-logout {
          display: flex; align-items: center; gap: 9px;
          border-radius: 12px; border: 1px solid rgba(255,255,255,0.09);
          padding: 10px 13px; font-size: 13px; font-weight: 600;
          background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.60);
          transition: background 160ms ease, color 160ms ease, border-color 160ms ease;
          cursor: pointer;
        }
        .sb-logout:hover {
          background: rgba(255,100,100,0.1);
          border-color: rgba(255,100,100,0.25);
          color: #ff8080;
        }

        .sb-login-link {
          display: block; text-align: center; padding: 11px 13px;
          border-radius: 12px; font-size: 13px; font-weight: 600;
          color: rgba(255,255,255,0.65);
          border: 1px solid rgba(255,255,255,0.10);
          transition: background 150ms ease, color 150ms ease;
        }
        .sb-login-link:hover { background: rgba(255,255,255,0.07); color: #fff; }

        .sb-signup-btn {
          display: block; text-align: center; padding: 11px 13px;
          border-radius: 12px; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #5b7cff, #4de2ff);
          color: #060b14;
          box-shadow: 0 6px 20px rgba(91,124,255,0.35);
          transition: transform 180ms ease, box-shadow 180ms ease;
        }
        .sb-signup-btn:hover { transform: translateY(-1px); box-shadow: 0 10px 28px rgba(91,124,255,0.5); }

        /* ── Collapse on small screens ── */
        @media (max-width: 850px) {
          .sb-root { width: 72px; min-width: 72px; padding: 18px 10px; align-items: center; }
          .sb-brand { justify-content: center; padding-bottom: 18px; }
          .sb-brand span:not(.sb-brand-icon) { display: none; }
          .sb-link { justify-content: center; padding: 12px; }
          .sb-link span:not(.sb-link-icon):not(.sb-active-dot) { display: none; }
          .sb-link-icon { width: 32px; height: 32px; border-radius: 10px; }
          .sb-link:hover { transform: none; }
          .sb-user-name, .sb-user-role { display: none; }
          .sb-login-link span, .sb-signup-btn span { display: none; }
          .sb-login-link { padding: 12px 10px; }
          .sb-signup-btn { padding: 12px 10px; }
        }
      `}</style>

            <Link to="/" className="sb-brand">
                <span className="sb-brand-icon"><Plane size={14} /></span>
                <span>JobMatch <span className="sb-brand-sub">Copilot</span></span>
            </Link>

            <nav className="sb-nav">
                {NAV_ITEMS.map((item) => {
                    const Icon   = item.icon;
                    const active = item.match(pathname);
                    return (
                        <Link key={item.to} to={item.to} className={`sb-link ${active ? 'active' : ''}`}>
                            <span className="sb-link-icon"><Icon size={16} /></span>
                            <span>{item.label}</span>
                            {active && <span className="sb-active-dot" />}
                        </Link>
                    );
                })}
            </nav>

            <div className="sb-footer">
                {user ? (
                    <>
                        <div className="sb-user">
                            <span className="sb-avatar">{initials}</span>
                            <div style={{ minWidth: 0 }}>
                                <div className="sb-user-name">{user.name || user.email || 'Account'}</div>
                                <div className="sb-user-role">Job seeker</div>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="sb-logout">
                            <LogOut size={14} /> <span>Logout</span>
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login"  className="sb-login-link">Login</Link>
                        <Link to="/signup" className="sb-signup-btn">Sign up</Link>
                    </>
                )}
            </div>
        </aside>
    );
}