import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Send, Bookmark, Users, FileText, CheckCheck, X,
    BellOff, Sparkles, Mail, Smartphone,
    Shield, ArrowLeft, Inbox, Settings2,
} from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import { api } from '../apiClient.js';

/* ─── Type meta ─── */
const TYPE_META = {
    application:        { icon: Send,     gradient: 'linear-gradient(135deg,#667eea,#764ba2)', glow: 'rgba(102,126,234,0.30)' },
    saved_job_closing:  { icon: Bookmark, gradient: 'linear-gradient(135deg,#f6d365,#fda085)', glow: 'rgba(253,160,133,0.30)' },
    application_viewed: { icon: FileText, gradient: 'linear-gradient(135deg,#43e97b,#38f9d7)', glow: 'rgba(67,233,123,0.30)' },
    system:             { icon: Users,    gradient: 'linear-gradient(135deg,#4facfe,#00f2fe)', glow: 'rgba(79,172,254,0.30)' },
};

function timeAgo(d) {
    const m = Math.floor((Date.now() - new Date(d)) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
}

/* ─── Default settings state ─── */
const DEFAULT_SETTINGS = {
    email_applications: true,
    email_saved_closing: true,
    email_weekly_digest: false,
    push_applications: true,
    push_job_alerts: true,
    push_messages: false,
    in_app_all: true,
    in_app_sounds: false,
    marketing: false,
};

/* ── Styles ── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap');

/*
  The sidebar is position:fixed at 240px wide (72px on mobile).
  We offset the page content with padding-left so nothing overlaps.
*/
.nc-page {
  min-height: 100vh;
  padding-left: 240px;
  background: #080d14;
  font-family: 'Inter', sans-serif;
  color: #eef4ff;
  display: flex;
  flex-direction: column;
}
.nc-page *, .nc-page *::before, .nc-page *::after { box-sizing: border-box; }
.nc-page a { text-decoration: none; color: inherit; }
.nc-page button { font-family: inherit; cursor: pointer; }
@media (max-width: 850px) { .nc-page { padding-left: 72px; } }

.nc-main { flex: 1; padding: 48px 36px 64px; max-width: 1100px; width: 100%; }

/* ── Page header ── */
.nc-back { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.35); margin-bottom: 28px; transition: color 150ms; background: none; border: none; padding: 0; }
.nc-back:hover { color: #5b7cff; }
.nc-page-head { margin-bottom: 32px; }
.nc-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #5b7cff; margin: 0 0 10px; font-family: 'IBM Plex Mono', monospace; }
.nc-page-head h1 { font-size: clamp(2rem, 4vw, 2.8rem); font-weight: 800; margin: 0; color: #fff; letter-spacing: -0.03em; }

/* ── Two-column body ── */
.nc-body { display: grid; grid-template-columns: 1fr 380px; gap: 24px; align-items: start; }
@media (max-width: 900px) { .nc-body { grid-template-columns: 1fr; } }

/* ── Shared panel ── */
.nc-panel {
  border-radius: 24px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  overflow: hidden;
  position: relative;
}
.nc-panel::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, #667eea, #f6416c, #fda085, #43e97b, #4facfe, #667eea);
  background-size: 200% 100%;
  animation: nc-shimmer 4s linear infinite;
}
@keyframes nc-shimmer { from { background-position: 0%; } to { background-position: 200%; } }

/* ── Feed panel header ── */
.nc-feed-head {
  padding: 22px 22px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  display: flex; flex-direction: column; gap: 16px;
}
.nc-feed-head-top { display: flex; align-items: center; justify-content: space-between; }
.nc-feed-title { display: flex; align-items: center; gap: 10px; }
.nc-feed-title h2 { margin: 0; font-size: 17px; font-weight: 700; color: #fff; }
.nc-feed-count {
  font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 999px;
  background: rgba(91,124,255,0.18); color: #5b7cff;
  border: 1px solid rgba(91,124,255,0.3);
}
.nc-mark-btn {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: 600; color: #fff;
  background: rgba(91,124,255,0.18); border: 1px solid rgba(91,124,255,0.35);
  border-radius: 999px; padding: 6px 12px; transition: all 160ms;
}
.nc-mark-btn:hover { background: rgba(91,124,255,0.35); box-shadow: 0 0 16px rgba(91,124,255,0.25); }

/* Filter tabs */
.nc-tabs { display: flex; gap: 4px; }
.nc-tab {
  font-size: 12px; font-weight: 600; padding: 7px 16px; border-radius: 999px;
  border: none; background: transparent; color: rgba(255,255,255,0.35);
  cursor: pointer; transition: all 150ms;
}
.nc-tab.active { background: rgba(255,255,255,0.09); color: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.3); }
.nc-tab:hover:not(.active) { color: rgba(255,255,255,0.65); }

/* ── Notification item ── */
.nc-list { padding: 14px; display: flex; flex-direction: column; gap: 8px; min-height: 320px; }
.nc-item {
  display: flex; align-items: flex-start; gap: 13px; padding: 15px 16px; border-radius: 16px;
  background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
  cursor: pointer; position: relative; transition: all 180ms;
  animation: nc-itemIn 300ms cubic-bezier(0.16,1,0.3,1) both;
}
.nc-item:hover { background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.14); transform: translateX(3px); }
.nc-item.unread { background: rgba(91,124,255,0.07); border-color: rgba(91,124,255,0.2); }
.nc-item.unread:hover { background: rgba(91,124,255,0.12); box-shadow: 0 4px 20px rgba(91,124,255,0.12); }
.nc-item:hover .nc-item-dismiss { opacity: 1; transform: scale(1); }
@keyframes nc-itemIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

.nc-item-icon {
  width: 38px; height: 38px; border-radius: 12px; display: flex; align-items: center;
  justify-content: center; flex-shrink: 0; box-shadow: 0 4px 14px var(--item-glow, rgba(0,0,0,0.3));
}
.nc-item-body { flex: 1; min-width: 0; }
.nc-item-text { font-size: 13.5px; color: rgba(255,255,255,0.88); margin: 0; line-height: 1.45; font-weight: 500; padding-right: 24px; }
.nc-item-sub { font-size: 11.5px; color: rgba(255,255,255,0.35); margin: 3px 0 0; }
.nc-item-foot { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.nc-item-time { font-size: 10.5px; color: rgba(255,255,255,0.25); font-family: 'IBM Plex Mono', monospace; }
.nc-new-chip {
  font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
  color: #43e97b; background: rgba(67,233,123,0.12);
  padding: 2px 8px; border-radius: 999px; border: 1px solid rgba(67,233,123,0.28);
}
.nc-unread-dot {
  position: absolute; top: 16px; right: 48px;
  width: 7px; height: 7px; border-radius: 50%;
  background: linear-gradient(135deg, #5b7cff, #f6416c);
  box-shadow: 0 0 8px rgba(91,124,255,0.8);
}
.nc-item-dismiss {
  position: absolute; top: 12px; right: 12px; width: 24px; height: 24px;
  border-radius: 8px; display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.3);
  border: none; opacity: 0; transform: scale(0.8); transition: all 150ms;
}
.nc-item-dismiss:hover { background: rgba(246,65,108,0.2); color: #f6416c; }

/* Empty state */
.nc-empty { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 60px 24px; text-align: center; }
.nc-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; }
.nc-empty h3 { margin: 0; font-size: 15px; color: rgba(255,255,255,0.65); font-weight: 700; }
.nc-empty p { margin: 0; font-size: 12.5px; color: rgba(255,255,255,0.28); }

/* Feed footer */
.nc-feed-foot { padding: 12px 20px 16px; border-top: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: center; }
.nc-clear-btn { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.28); background: none; border: none; padding: 7px 16px; border-radius: 999px; transition: all 150ms; }
.nc-clear-btn:hover { color: #f6416c; background: rgba(246,65,108,0.1); }

/* ── Settings panel ── */
.nc-settings-head { padding: 22px 22px 16px; border-bottom: 1px solid rgba(255,255,255,0.06); display: flex; align-items: center; gap: 10px; }
.nc-settings-head h2 { margin: 0; font-size: 16px; font-weight: 700; color: #fff; }
.nc-settings-body { padding: 16px; display: flex; flex-direction: column; gap: 6px; }

/* Settings group */
.nc-setting-group { margin-bottom: 6px; }
.nc-group-label {
  font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
  color: rgba(255,255,255,0.3); font-family: 'IBM Plex Mono', monospace;
  padding: 10px 10px 8px; display: flex; align-items: center; gap: 7px;
}
.nc-group-label svg { color: rgba(255,255,255,0.2); }

/* Setting row */
.nc-setting-row {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 11px 12px; border-radius: 12px; background: transparent;
  transition: background 150ms;
}
.nc-setting-row:hover { background: rgba(255,255,255,0.04); }
.nc-setting-label { display: flex; flex-direction: column; gap: 2px; }
.nc-setting-name { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.82); }
.nc-setting-desc { font-size: 11px; color: rgba(255,255,255,0.28); }

/* Toggle */
.nc-toggle {
  position: relative; width: 38px; height: 21px; border-radius: 999px;
  background: rgba(255,255,255,0.1); border: none; cursor: pointer; flex-shrink: 0;
  transition: background 200ms;
}
.nc-toggle.on { background: linear-gradient(135deg, #5b7cff, #4de2ff); box-shadow: 0 0 12px rgba(91,124,255,0.4); }
.nc-toggle::after {
  content: ''; position: absolute; top: 3px; left: 3px;
  width: 15px; height: 15px; border-radius: 50%; background: #fff;
  transition: transform 200ms cubic-bezier(0.34,1.56,0.64,1);
  box-shadow: 0 2px 6px rgba(0,0,0,0.35);
}
.nc-toggle.on::after { transform: translateX(17px); }

.nc-settings-save {
  margin: 12px 16px 16px; display: flex; align-items: center; justify-content: space-between;
  padding: 13px 16px; border-radius: 14px; gap: 12px;
  background: rgba(91,124,255,0.09); border: 1px solid rgba(91,124,255,0.22);
}
.nc-settings-save span { font-size: 12px; color: rgba(255,255,255,0.45); }
.nc-save-btn {
  font-size: 12px; font-weight: 700; color: #fff; border: none; border-radius: 10px;
  padding: 8px 16px; background: linear-gradient(135deg, #5b7cff, #4de2ff); transition: all 160ms;
}
.nc-save-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(91,124,255,0.4); }
.nc-saved-msg { font-size: 12px; color: #43e97b; font-weight: 600; }

/* Footer */
.nc-page-footer { border-top: 1px solid rgba(255,255,255,0.06); padding: 22px 28px; font-size: 13px; color: rgba(255,255,255,0.22); }
`;

/* ─── Setting Toggle Row ─── */
function SettingRow({ name, desc, settingKey, value, onChange }) {
    return (
        <div className="nc-setting-row">
            <div className="nc-setting-label">
                <span className="nc-setting-name">{name}</span>
                {desc && <span className="nc-setting-desc">{desc}</span>}
            </div>
            <button
                className={`nc-toggle ${value ? 'on' : ''}`}
                onClick={() => onChange(settingKey, !value)}
                aria-label={`Toggle ${name}`}
            />
        </div>
    );
}

/* ─── Main Component ─── */
export default function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [saved, setSaved] = useState(false);

    const loadNotifications = useCallback(async () => {
        try {
            const data = await api.get('/api/notifications');
            setNotifications(data);
        } catch {
            // silently fail — offline or not authed
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadNotifications();
        const id = setInterval(loadNotifications, 60000);
        return () => clearInterval(id);
    }, [loadNotifications]);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const markAllRead = async () => {
        setNotifications((p) => p.map((n) => ({ ...n, read: true })));
        try { await api.patch('/api/notifications/read-all', {}); } catch { loadNotifications(); }
    };

    const toggleRead = async (n) => {
        const next = !n.read;
        setNotifications((p) => p.map((x) => (x._id === n._id ? { ...x, read: next } : x)));
        try { await api.patch(`/api/notifications/${n._id}/read`, { read: next }); } catch { loadNotifications(); }
    };

    const dismiss = async (id, e) => {
        e.stopPropagation();
        setNotifications((p) => p.filter((n) => n._id !== id));
        try { await api.delete(`/api/notifications/${id}`); } catch { loadNotifications(); }
    };

    const clearAll = async () => {
        setNotifications([]);
        try { await api.delete('/api/notifications'); } catch { loadNotifications(); }
    };

    const toggleSetting = (key, val) => {
        setSettings((p) => ({ ...p, [key]: val }));
        setSaved(false);
    };

    const saveSettings = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const visible = filter === 'unread'
        ? notifications.filter((n) => !n.read)
        : notifications;

    return (
        <div className="nc-page">
            <style>{CSS}</style>
            <Sidebar />

            <div className="nc-main">
                {/* Page Header */}
                <Link to="/" className="nc-back">
                    <ArrowLeft size={14} /> Back to home
                </Link>
                    <div className="nc-page-head">
                        <p className="nc-eyebrow">Notifications</p>
                        <h1>Notification Center</h1>
                    </div>

                    {/* Two-column body */}
                    <div className="nc-body">

                        {/* ── LEFT: Feed ── */}
                        <motion.div
                            className="nc-panel"
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        >
                            {/* Feed header */}
                            <div className="nc-feed-head">
                                <div className="nc-feed-head-top">
                                    <div className="nc-feed-title">
                                        <h2>Inbox</h2>
                                        {notifications.length > 0 && (
                                            <span className="nc-feed-count">{notifications.length}</span>
                                        )}
                                    </div>
                                    {unreadCount > 0 && (
                                        <button onClick={markAllRead} className="nc-mark-btn">
                                            <CheckCheck size={11} /> Mark all read
                                        </button>
                                    )}
                                </div>
                                {notifications.length > 0 && (
                                    <div className="nc-tabs">
                                        {['all', 'unread'].map((f) => (
                                            <button
                                                key={f}
                                                className={`nc-tab ${filter === f ? 'active' : ''}`}
                                                onClick={() => setFilter(f)}
                                            >
                                                {f === 'all' ? 'All' : `Unread${unreadCount > 0 ? ` · ${unreadCount}` : ''}`}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* List */}
                            <div className="nc-list">
                                {loading ? (
                                    <div className="nc-empty">
                                        <div className="nc-empty-icon"><Sparkles size={22} color="rgba(91,124,255,0.6)" /></div>
                                        <h3>Loading…</h3>
                                    </div>
                                ) : visible.length === 0 ? (
                                    <div className="nc-empty">
                                        <div className="nc-empty-icon"><BellOff size={22} color="rgba(255,255,255,0.2)" /></div>
                                        <h3>{filter === 'unread' ? 'All caught up!' : "You're all caught up"}</h3>
                                        <p>New updates will appear here automatically</p>
                                    </div>
                                ) : (
                                    <AnimatePresence>
                                        {visible.map((n, i) => {
                                            const meta = TYPE_META[n.type] || TYPE_META.system;
                                            const Icon = meta.icon;
                                            return (
                                                <motion.div
                                                    key={n._id}
                                                    className={`nc-item ${!n.read ? 'unread' : ''}`}
                                                    style={{ animationDelay: `${i * 40}ms`, '--item-glow': meta.glow }}
                                                    onClick={() => toggleRead(n)}
                                                    exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                                                >
                                                    <span className="nc-item-icon" style={{ background: meta.gradient }}>
                                                        <Icon size={16} color="#fff" />
                                                    </span>
                                                    <div className="nc-item-body">
                                                        <p className="nc-item-text">{n.text}</p>
                                                        {n.sub && <p className="nc-item-sub">{n.sub}</p>}
                                                        <div className="nc-item-foot">
                                                            <span className="nc-item-time">{timeAgo(n.createdAt)}</span>
                                                            {!n.read && <span className="nc-new-chip">New</span>}
                                                        </div>
                                                    </div>
                                                    {!n.read && <span className="nc-unread-dot" />}
                                                    <button
                                                        className="nc-item-dismiss"
                                                        onClick={(e) => dismiss(n._id, e)}
                                                        aria-label="Dismiss"
                                                    >
                                                        <X size={11} />
                                                    </button>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>
                                )}
                            </div>

                            {notifications.length > 0 && (
                                <div className="nc-feed-foot">
                                    <button className="nc-clear-btn" onClick={clearAll}>Clear all notifications</button>
                                </div>
                            )}
                        </motion.div>

                        {/* ── RIGHT: Settings ── */}
                        <motion.div
                            className="nc-panel"
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
                        >
                            <div className="nc-settings-head">
                                <Settings2 size={18} color="#5b7cff" />
                                <h2>Notification Settings</h2>
                            </div>

                            <div className="nc-settings-body">

                                {/* Email */}
                                <div className="nc-setting-group">
                                    <div className="nc-group-label"><Mail size={12} /> Email</div>
                                    <SettingRow name="Application updates" desc="When your application status changes" settingKey="email_applications" value={settings.email_applications} onChange={toggleSetting} />
                                    <SettingRow name="Saved job closing" desc="Before a saved job expires" settingKey="email_saved_closing" value={settings.email_saved_closing} onChange={toggleSetting} />
                                    <SettingRow name="Weekly digest" desc="Summary of new matching jobs" settingKey="email_weekly_digest" value={settings.email_weekly_digest} onChange={toggleSetting} />
                                </div>

                                {/* Push */}
                                <div className="nc-setting-group">
                                    <div className="nc-group-label"><Smartphone size={12} /> Push Notifications</div>
                                    <SettingRow name="Application activity" desc="Real-time application status" settingKey="push_applications" value={settings.push_applications} onChange={toggleSetting} />
                                    <SettingRow name="Job alerts" desc="New jobs matching your preferences" settingKey="push_job_alerts" value={settings.push_job_alerts} onChange={toggleSetting} />
                                    <SettingRow name="Messages" desc="Recruiter and employer messages" settingKey="push_messages" value={settings.push_messages} onChange={toggleSetting} />
                                </div>

                                {/* In-app */}
                                <div className="nc-setting-group">
                                    <div className="nc-group-label"><Inbox size={12} /> In-App</div>
                                    <SettingRow name="All in-app alerts" desc="Notifications inside JobMatch" settingKey="in_app_all" value={settings.in_app_all} onChange={toggleSetting} />
                                    <SettingRow name="Sound effects" desc="Play a sound for new alerts" settingKey="in_app_sounds" value={settings.in_app_sounds} onChange={toggleSetting} />
                                </div>

                                {/* Other */}
                                <div className="nc-setting-group">
                                    <div className="nc-group-label"><Shield size={12} /> Privacy</div>
                                    <SettingRow name="Marketing & promos" desc="Offers, tips and product updates" settingKey="marketing" value={settings.marketing} onChange={toggleSetting} />
                                </div>
                            </div>

                            <div className="nc-settings-save">
                                {saved
                                    ? <span className="nc-saved-msg">✓ Preferences saved!</span>
                                    : <span>Save your preferences</span>
                                }
                                <button className="nc-save-btn" onClick={saveSettings}>Save</button>
                            </div>
                        </motion.div>

                </div>{/* nc-body */}
            </div>{/* nc-main */}

            <footer className="nc-page-footer">
                © 2026 JobMatch Copilot. Built for modern recruiting teams.
            </footer>
        </div>
    );
}
