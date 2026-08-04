import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plane, Home as HomeIcon, Briefcase, LayoutGrid, Bell, User, LogOut, Wrench } from 'lucide-react';
import { AuthContext } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
    { to: '/', label: 'Home', icon: HomeIcon, match: (p) => p === '/' },
    { to: '/jobs', label: 'Jobs', icon: Briefcase, match: (p) => p.startsWith('/jobs') },
    { to: '/categories', label: 'Categories', icon: LayoutGrid, match: (p) => p.startsWith('/categories') },
    { to: '/tools/resume-builder', label: 'Tools', icon: Wrench, match: (p) => p.startsWith('/tools') },
    { to: '/notifications', label: 'Notifications', icon: Bell, match: (p) => p.startsWith('/notifications') },
    { to: '/dashboard', label: 'Dashboard', icon: User, match: (p) => p.startsWith('/dashboard') },
];

export default function Sidebar() {
    // Defensive: if AuthContext isn't available yet, or provides a different
    // shape than { user, logout }, fall back gracefully instead of crashing
    // the whole app. Adjust the property names below if your real
    // AuthContext uses different ones (e.g. `currentUser` / `signOut`).
    // eslint-disable-next-line react-hooks/rules-of-hooks -- AuthContext is a
    // static import, so this condition never changes across renders; this
    // just prevents a hard crash if AuthContext.jsx doesn't export a named
    // `AuthContext` (e.g. it uses a default export instead).
    const authValue = (AuthContext ? useContext(AuthContext) : null) || {};
    const user = authValue.user || null;
    const logout = typeof authValue.logout === 'function' ? authValue.logout : () => { };
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const handleLogout = () => { logout(); navigate('/'); };
    const initials = (user?.name || 'U').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

    return (
        <aside className="sb-root">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .sb-root {
          width: 240px;
          min-width: 240px;
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          z-index: 40;
          overflow-y: auto;
          background: linear-gradient(180deg, rgba(9, 13, 22, 0.98), rgba(7, 10, 18, 0.96));
          border-right: 1px solid rgba(255,255,255,0.08);
          display: flex;
          flex-direction: column;
          padding: 24px 16px;
          font-family: 'Inter', sans-serif;
          box-sizing: border-box;
        }
        .sb-root * { box-sizing: border-box; }
        .sb-root a { text-decoration: none; color: inherit; }

        .sb-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-bottom: 24px;
          margin-bottom: 18px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          color: #fff;
          font-weight: 700;
          font-size: 15px;
        }
        .sb-brand-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 12px;
          background: linear-gradient(135deg, #5b7cff, #4de2ff);
          color: #060b14;
          flex-shrink: 0;
          font-weight: 700;
        }
        .sb-brand-sub { color: rgba(255,255,255,0.66); font-weight: 500; }

        .sb-nav { display: flex; flex-direction: column; gap: 8px; flex: 1; margin-top: 20px; }
        .sb-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          color: rgba(255,255,255,0.72);
          transition: background 160ms ease, color 160ms ease, transform 160ms ease;
        }
        .sb-link:hover { background: rgba(255,255,255,0.08); color: #fff; transform: translateX(1px); }
        .sb-link.active { background: rgba(77,226,255,0.14); color: #fff; }
        .sb-link:focus-visible { outline: 2px solid rgba(77,226,255,0.8); outline-offset: 3px; }

        .sb-footer { border-top: 1px solid rgba(255,255,255,0.08); padding-top: 20px; display: flex; flex-direction: column; gap: 12px; }
        .sb-user { display: flex; align-items: center; gap: 12px; padding: 8px 6px 10px; }
        .sb-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(77,226,255,0.14);
          color: #4de2ff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .sb-user-name { font-size: 13px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sb-logout {
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.12);
          padding: 10px 14px;
          font-size: 13px;
          font-weight: 600;
          background: rgba(255,255,255,0.05);
          color: #fff;
          transition: background 150ms ease;
          cursor: pointer;
        }
        .sb-logout:hover { background: rgba(255,255,255,0.12); }

        .sb-login-link {
          display: block;
          text-align: center;
          padding: 11px 14px;
          border-radius: 14px;
          font-size: 13px;
          color: rgba(255,255,255,0.75);
          border: 1px solid rgba(255,255,255,0.12);
          transition: background 150ms ease, color 150ms ease;
        }
        .sb-login-link:hover { background: rgba(255,255,255,0.08); color: #fff; }
        .sb-signup-btn {
          display: block;
          text-align: center;
          padding: 11px 14px;
          border-radius: 14px;
          font-size: 13px;
          font-weight: 700;
          background: linear-gradient(135deg, #5b7cff, #4de2ff);
          color: #060b14;
        }

        @media (max-width: 850px) {
          .sb-root { width: 72px; min-width: 72px; padding: 18px 10px; align-items: center; }
          .sb-brand { justify-content: center; padding-bottom: 18px; }
          .sb-brand span:not(.sb-brand-icon) { display: none; }
          .sb-link span { display: none; }
          .sb-link { justify-content: center; }
          .sb-user-name { display: none; }
          .sb-login-link { padding: 12px 10px; }
          .sb-signup-btn { padding: 12px 10px; }
        }
      `}</style>

            <Link to="/" className="sb-brand">
                <span className="sb-brand-icon"><Plane size={13} /></span>
                <span>JobMatch <span className="sb-brand-sub">Copilot</span></span>
            </Link>

            <nav className="sb-nav">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = item.match(pathname);
                    return (
                        <Link key={item.to} to={item.to} className={`sb-link ${active ? 'active' : ''}`}>
                            <Icon size={16} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="sb-footer">
                {user ? (
                    <>
                        <div className="sb-user">
                            <span className="sb-avatar">{initials}</span>
                            <span className="sb-user-name">{user.name || user.email || 'Account'}</span>
                        </div>
                        <button onClick={handleLogout} className="sb-logout">
                            <LogOut size={14} /> <span>Logout</span>
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="sb-login-link">Login</Link>
                        <Link to="/signup" className="sb-signup-btn">Sign up</Link>
                    </>
                )}
            </div>
        </aside>
    );
}