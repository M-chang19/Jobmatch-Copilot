import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plane, Home as HomeIcon, Briefcase, LayoutGrid, Bell, User, LogOut, Wrench } from 'lucide-react';
import { AuthContext } from '../AuthContext.jsx';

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
          width: 224px; min-width: 224px; height: 100vh; position: sticky; top: 0; z-index: 40;
          background: #0B0B0C; border-right: 1px solid rgba(255,255,255,0.08);
          display: flex; flex-direction: column; padding: 20px 14px;
          font-family: 'Inter', sans-serif; box-sizing: border-box;
        }
        .sb-root * { box-sizing: border-box; }
        .sb-root a { text-decoration: none; }

        .sb-brand {
          display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 15px;
          color: #F2F2F0; padding: 6px 8px 22px; border-bottom: 1px solid rgba(255,255,255,0.08); margin-bottom: 18px;
        }
        .sb-brand-icon {
          display: flex; align-items: center; justify-content: center; width: 26px; height: 26px;
          border-radius: 6px; background: #43C39B; color: #0B0B0C; flex-shrink: 0;
        }
        .sb-brand-sub { color: #9CA3AF; font-weight: 400; }

        .sb-nav { display: flex; flex-direction: column; gap: 3px; flex: 1; }
        .sb-link {
          display: flex; align-items: center; gap: 11px; padding: 10px 12px; border-radius: 9px;
          font-size: 13.5px; font-weight: 500; color: #9CA3AF; transition: background 150ms, color 150ms;
        }
        .sb-link:hover { background: rgba(255,255,255,0.06); color: #F2F2F0; }
        .sb-link.active { background: rgba(67,195,155,0.14); color: #43C39B; }
        .sb-link:focus-visible { outline: 2px solid #43C39B; outline-offset: 2px; }

        .sb-footer { border-top: 1px solid rgba(255,255,255,0.08); padding-top: 14px; display: flex; flex-direction: column; gap: 8px; }
        .sb-user { display: flex; align-items: center; gap: 10px; padding: 4px 6px 10px; }
        .sb-avatar {
          width: 30px; height: 30px; border-radius: 50%; background: rgba(67,195,155,0.15); color: #43C39B;
          display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex-shrink: 0;
        }
        .sb-user-name { font-size: 13px; color: #F2F2F0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sb-logout {
          display: flex; align-items: center; gap: 8px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.12);
          padding: 9px 12px; font-size: 12.5px; font-weight: 500; background: transparent; color: #F2F2F0;
          transition: background 150ms; cursor: pointer;
        }
        .sb-logout:hover { background: rgba(255,255,255,0.08); }

        .sb-login-link {
          display: block; text-align: center; padding: 9px 12px; border-radius: 9px; font-size: 13px;
          color: #9CA3AF; border: 1px solid rgba(255,255,255,0.12); transition: background 150ms, color 150ms;
        }
        .sb-login-link:hover { background: rgba(255,255,255,0.06); color: #F2F2F0; }
        .sb-signup-btn {
          display: block; text-align: center; padding: 9px 12px; border-radius: 9px; font-size: 13px; font-weight: 600;
          background: #43C39B; color: #0B0B0C;
        }

        @media (max-width: 850px) {
          .sb-root { width: 72px; min-width: 72px; padding: 16px 10px; align-items: center; }
          .sb-brand { justify-content: center; padding: 6px 0 18px; }
          .sb-brand span:not(.sb-brand-icon) { display: none; }
          .sb-link span { display: none; }
          .sb-link { justify-content: center; }
          .sb-user-name, .sb-login-link span { display: none; }
          .sb-logout span, .sb-login-link { }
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