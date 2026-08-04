import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Bell, Send, Bookmark, Users, X, CheckCheck, Sparkles, FileText, BellOff } from 'lucide-react';
import { api } from '../apiClient.js';

const TYPE_META = {
    application:        { icon: Send,     gradient: 'linear-gradient(135deg, #667eea, #764ba2)', glow: 'rgba(102,126,234,0.35)' },
    saved_job_closing:  { icon: Bookmark, gradient: 'linear-gradient(135deg, #f6d365, #fda085)', glow: 'rgba(253,160,133,0.35)' },
    application_viewed: { icon: FileText, gradient: 'linear-gradient(135deg, #43e97b, #38f9d7)', glow: 'rgba(67,233,123,0.35)' },
    system:             { icon: Users,    gradient: 'linear-gradient(135deg, #4facfe, #00f2fe)', glow: 'rgba(79,172,254,0.35)' },
};

function timeAgo(dateString) {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.nb2-root { position: relative; font-family: 'Inter', sans-serif; }

/* ── Bell Trigger ── */
.nb2-trigger {
  position: relative; display: flex; align-items: center; justify-content: center;
  width: 42px; height: 42px; border-radius: 14px; border: none; cursor: pointer;
  background: rgba(255,255,255,0.06);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255,255,255,0.10);
  color: rgba(255,255,255,0.85);
  transition: all 200ms cubic-bezier(0.34,1.56,0.64,1);
}
.nb2-trigger:hover {
  background: rgba(255,255,255,0.12);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.3);
}
.nb2-trigger:active { transform: scale(0.93); }
.nb2-trigger.is-open {
  background: rgba(255,255,255,0.14);
  box-shadow: 0 0 0 1px rgba(255,255,255,0.2), 0 8px 32px rgba(0,0,0,0.35);
}

/* Badge */
.nb2-badge {
  position: absolute; top: -5px; right: -5px;
  min-width: 18px; height: 18px; padding: 0 4px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f6416c, #ff6b6b);
  color: #fff; font-size: 10px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
  border: 2px solid #0f0f17;
  box-shadow: 0 0 10px rgba(246,65,108,0.7);
  animation: nb2-pop 400ms cubic-bezier(0.34,1.56,0.64,1);
}
@keyframes nb2-pop { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }

/* Bell ring animation when there are unread */
.nb2-trigger.has-unread .nb2-bell-icon {
  animation: nb2-ring 2.4s ease-in-out infinite;
  transform-origin: 50% 4px;
}
@keyframes nb2-ring {
  0%,60%,100% { transform: rotate(0deg); }
  65% { transform: rotate(12deg); }
  70% { transform: rotate(-10deg); }
  75% { transform: rotate(8deg); }
  80% { transform: rotate(-6deg); }
  85% { transform: rotate(0deg); }
}

/* ── Panel ── */
.nb2-panel {
  position: absolute; top: calc(100% + 12px); right: 0; width: 360px;
  max-height: 520px; display: flex; flex-direction: column; overflow: hidden;
  border-radius: 20px;
  background: rgba(14, 14, 24, 0.92);
  backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255,255,255,0.10);
  box-shadow:
    0 32px 80px rgba(0,0,0,0.55),
    0 0 0 1px rgba(255,255,255,0.05) inset,
    0 1px 0 rgba(255,255,255,0.12) inset;
  z-index: 60;
  transform-origin: top right;
  animation: nb2-slideIn 250ms cubic-bezier(0.16,1,0.3,1);
}
@keyframes nb2-slideIn {
  from { opacity: 0; transform: translateY(-10px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* Gradient accent line on top */
.nb2-panel::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, #667eea, #f6416c, #fda085, #43e97b, #4facfe);
  background-size: 200% 100%;
  animation: nb2-shimmer 3s linear infinite;
  border-radius: 20px 20px 0 0;
}
@keyframes nb2-shimmer { from { background-position: 0% 0%; } to { background-position: 200% 0%; } }

/* ── Header ── */
.nb2-head {
  padding: 20px 20px 14px;
  display: flex; flex-direction: column; gap: 14px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.nb2-head-top { display: flex; align-items: center; justify-content: space-between; }
.nb2-title { display: flex; align-items: center; gap: 10px; }
.nb2-title h4 {
  margin: 0; font-size: 16px; font-weight: 700; color: #fff; letter-spacing: -0.02em;
}
.nb2-title-count {
  font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.35);
  font-variant-numeric: tabular-nums;
}

.nb2-mark-btn {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: 600; color: #fff;
  background: rgba(102,126,234,0.25);
  border: 1px solid rgba(102,126,234,0.4);
  border-radius: 999px; padding: 5px 11px; cursor: pointer;
  transition: all 150ms;
}
.nb2-mark-btn:hover {
  background: rgba(102,126,234,0.45);
  box-shadow: 0 0 14px rgba(102,126,234,0.35);
}

/* Filter tabs */
.nb2-tabs {
  display: flex; gap: 3px; background: rgba(255,255,255,0.05);
  padding: 3px; border-radius: 10px; width: fit-content;
}
.nb2-tab {
  font-size: 11.5px; font-weight: 600; padding: 5px 13px;
  border-radius: 7px; border: none; background: transparent;
  color: rgba(255,255,255,0.4); cursor: pointer; transition: all 150ms;
}
.nb2-tab.active {
  background: rgba(255,255,255,0.12);
  color: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.3);
}

/* ── Notification List ── */
.nb2-list {
  overflow-y: auto; flex: 1; padding: 12px;
  display: flex; flex-direction: column; gap: 8px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,0.1) transparent;
}
.nb2-list::-webkit-scrollbar { width: 4px; }
.nb2-list::-webkit-scrollbar-track { background: transparent; }
.nb2-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 4px; }

/* ── Notification Card ── */
.nb2-card {
  position: relative; display: flex; gap: 12px; align-items: flex-start;
  padding: 13px 14px; border-radius: 14px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.06);
  cursor: pointer;
  transition: all 180ms cubic-bezier(0.34,1.56,0.64,1);
  animation: nb2-cardIn 300ms cubic-bezier(0.16,1,0.3,1) both;
}
.nb2-card:hover {
  background: rgba(255,255,255,0.08);
  border-color: rgba(255,255,255,0.14);
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.3);
}
.nb2-card.unread {
  background: rgba(102,126,234,0.07);
  border-color: rgba(102,126,234,0.2);
}
.nb2-card.unread:hover {
  background: rgba(102,126,234,0.12);
  border-color: rgba(102,126,234,0.3);
  box-shadow: 0 8px 24px rgba(102,126,234,0.15);
}
.nb2-card:hover .nb2-dismiss { opacity: 1; transform: scale(1); }
@keyframes nb2-cardIn {
  from { opacity: 0; transform: translateX(10px); }
  to   { opacity: 1; transform: translateX(0); }
}

/* Unread dot */
.nb2-card.unread::after {
  content: '';
  position: absolute; top: 14px; right: 14px;
  width: 7px; height: 7px; border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #f6416c);
  box-shadow: 0 0 8px rgba(102,126,234,0.8);
}

/* Avatar icon */
.nb2-avatar {
  width: 36px; height: 36px; border-radius: 11px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  box-shadow: 0 4px 12px var(--glow, rgba(0,0,0,0.3));
}

.nb2-body { flex: 1; min-width: 0; }
.nb2-text {
  font-size: 13px; color: rgba(255,255,255,0.9); margin: 0;
  line-height: 1.45; font-weight: 500; padding-right: 20px;
}
.nb2-sub { font-size: 11.5px; color: rgba(255,255,255,0.35); margin: 3px 0 0; }
.nb2-foot { display: flex; align-items: center; gap: 7px; margin-top: 8px; }
.nb2-time { font-size: 10.5px; color: rgba(255,255,255,0.25); font-variant-numeric: tabular-nums; }
.nb2-new-chip {
  font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
  color: #43e97b; background: rgba(67,233,123,0.12);
  padding: 2px 7px; border-radius: 999px;
  border: 1px solid rgba(67,233,123,0.3);
}

/* Dismiss button */
.nb2-dismiss {
  position: absolute; top: 10px; right: 10px;
  width: 22px; height: 22px; border-radius: 7px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.4);
  border: none; cursor: pointer;
  opacity: 0; transform: scale(0.8);
  transition: all 150ms;
}
.nb2-dismiss:hover { background: rgba(246,65,108,0.25); color: #f6416c; }

/* ── Empty State ── */
.nb2-empty {
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  padding: 52px 24px; text-align: center;
}
.nb2-empty-icon {
  width: 52px; height: 52px; border-radius: 16px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  display: flex; align-items: center; justify-content: center;
}
.nb2-empty h5 { margin: 0; font-size: 14px; color: rgba(255,255,255,0.7); font-weight: 600; }
.nb2-empty span { font-size: 12px; color: rgba(255,255,255,0.28); }

/* ── Footer ── */
.nb2-footer {
  padding: 10px 16px 14px; display: flex; justify-content: center;
  border-top: 1px solid rgba(255,255,255,0.05);
}
.nb2-clear-btn {
  font-size: 11.5px; font-weight: 600;
  color: rgba(255,255,255,0.3); background: none; border: none;
  cursor: pointer; padding: 6px 14px; border-radius: 999px;
  transition: all 150ms;
}
.nb2-clear-btn:hover { color: #f6416c; background: rgba(246,65,108,0.1); }
`;

export function NotificationsBell() {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const ref = useRef(null);

    const loadNotifications = useCallback(async () => {
        try {
            const data = await api.get('/api/notifications');
            setNotifications(data);
        } catch (err) {
            console.error('Failed to load notifications:', err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 60000);
        return () => clearInterval(interval);
    }, [loadNotifications]);

    useEffect(() => {
        const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const markAllRead = async () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        try { await api.patch('/api/notifications/read-all', {}); } catch { loadNotifications(); }
    };

    const toggleRead = async (n) => {
        const nextRead = !n.read;
        setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: nextRead } : x)));
        try { await api.patch(`/api/notifications/${n._id}/read`, { read: nextRead }); } catch { loadNotifications(); }
    };

    const dismiss = async (id, e) => {
        e.stopPropagation();
        setNotifications((prev) => prev.filter((n) => n._id !== id));
        try { await api.delete(`/api/notifications/${id}`); } catch { loadNotifications(); }
    };

    const clearAll = async () => {
        setNotifications([]);
        try { await api.delete('/api/notifications'); } catch { loadNotifications(); }
    };

    const visible = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

    return (
        <div className="nb2-root" ref={ref}>
            <style>{CSS}</style>

            {/* Bell Button */}
            <button
                className={`nb2-trigger ${unreadCount > 0 ? 'has-unread' : ''} ${open ? 'is-open' : ''}`}
                onClick={() => setOpen((o) => !o)}
                aria-label="Notifications"
            >
                <Bell size={17} className="nb2-bell-icon" />
                {unreadCount > 0 && <span className="nb2-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </button>

            {/* Dropdown Panel */}
            {open && (
                <div className="nb2-panel">
                    {/* Header */}
                    <div className="nb2-head">
                        <div className="nb2-head-top">
                            <div className="nb2-title">
                                <h4>Notifications</h4>
                                {notifications.length > 0 && (
                                    <span className="nb2-title-count">{notifications.length} total</span>
                                )}
                            </div>
                            {unreadCount > 0 && (
                                <button onClick={markAllRead} className="nb2-mark-btn">
                                    <CheckCheck size={11} /> Mark all read
                                </button>
                            )}
                        </div>

                        {notifications.length > 0 && (
                            <div className="nb2-tabs">
                                <button
                                    className={`nb2-tab ${filter === 'all' ? 'active' : ''}`}
                                    onClick={() => setFilter('all')}
                                >
                                    All
                                </button>
                                <button
                                    className={`nb2-tab ${filter === 'unread' ? 'active' : ''}`}
                                    onClick={() => setFilter('unread')}
                                >
                                    Unread{unreadCount > 0 ? ` · ${unreadCount}` : ''}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Notification List */}
                    <div className="nb2-list">
                        {loading ? (
                            <div className="nb2-empty">
                                <div className="nb2-empty-icon">
                                    <Sparkles size={20} color="rgba(102,126,234,0.7)" />
                                </div>
                                <h5>Loading…</h5>
                            </div>
                        ) : visible.length === 0 ? (
                            <div className="nb2-empty">
                                <div className="nb2-empty-icon">
                                    <BellOff size={20} color="rgba(255,255,255,0.25)" />
                                </div>
                                <h5>{filter === 'unread' ? 'All caught up!' : "You're all caught up"}</h5>
                                <span>New updates will appear here</span>
                            </div>
                        ) : (
                            visible.map((n, i) => {
                                const meta = TYPE_META[n.type] || TYPE_META.system;
                                const Icon = meta.icon;
                                return (
                                    <div
                                        key={n._id}
                                        className={`nb2-card ${!n.read ? 'unread' : ''}`}
                                        style={{ animationDelay: `${i * 35}ms` }}
                                        onClick={() => toggleRead(n)}
                                    >
                                        <span
                                            className="nb2-avatar"
                                            style={{
                                                background: meta.gradient,
                                                '--glow': meta.glow,
                                            }}
                                        >
                                            <Icon size={15} color="#fff" />
                                        </span>
                                        <div className="nb2-body">
                                            <p className="nb2-text">{n.text}</p>
                                            {n.sub && <p className="nb2-sub">{n.sub}</p>}
                                            <div className="nb2-foot">
                                                <span className="nb2-time">{timeAgo(n.createdAt)}</span>
                                                {!n.read && <span className="nb2-new-chip">New</span>}
                                            </div>
                                        </div>
                                        <button
                                            className="nb2-dismiss"
                                            onClick={(e) => dismiss(n._id, e)}
                                            aria-label="Dismiss"
                                        >
                                            <X size={11} />
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <div className="nb2-footer">
                            <button className="nb2-clear-btn" onClick={clearAll}>Clear all notifications</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default NotificationsBell;