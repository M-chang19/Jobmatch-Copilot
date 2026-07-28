import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Bell, Send, Bookmark, Users, X, CheckCheck, Sparkle, FileText } from 'lucide-react';
import { api } from '../apiClient.js';

// Maps backend `type` values to an icon + color for display.
// Extend this as you add more notification types on the backend.
const TYPE_META = {
    application: { icon: Send, tone: '#6E5AD6', toneSoft: '#ECE9FA' },
    saved_job_closing: { icon: Bookmark, tone: '#B8862F', toneSoft: '#FBF0DC' },
    application_viewed: { icon: FileText, tone: '#145C4C', toneSoft: '#E4F3EC' },
    system: { icon: Users, tone: '#145C4C', toneSoft: '#E4F3EC' },
};

function timeAgo(dateString) {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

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
        // Poll every 60s so new notifications (e.g. application updates) show up
        // without a manual refresh. Swap for websockets/SSE later if you want it live.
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
        <div className="nb-root" ref={ref}>
            <style>{`
        .nb-root { position: relative; font-family: 'Inter', sans-serif; }

        .nb-trigger {
          position: relative; display: flex; align-items: center; justify-content: center;
          width: 40px; height: 40px; border-radius: 12px;
          background: #171A21; color: #F2F2F0; border: none; cursor: pointer;
          box-shadow: 0 2px 6px rgba(23,26,33,0.25);
          transition: transform 160ms, box-shadow 160ms, background 160ms;
        }
        .nb-trigger:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(23,26,33,0.3); }
        .nb-trigger:active { transform: translateY(0) scale(0.95); }
        .nb-trigger.has-unread { background: linear-gradient(145deg, #1D2129, #171A21); }
        .nb-trigger.has-unread::before {
          content: ''; position: absolute; inset: -3px; border-radius: 14px; z-index: -1;
          background: conic-gradient(from 0deg, #43C39B, #B8862F, #43C39B);
          opacity: 0.5; filter: blur(3px);
        }
        .nb-trigger.is-open { border-radius: 12px 12px 4px 4px; }

        .nb-count {
          position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; padding: 0 4px;
          border-radius: 999px; background: #F2F2F0; color: #171A21;
          font-size: 10px; font-weight: 800; display: flex; align-items: center; justify-content: center;
          font-family: 'IBM Plex Mono', monospace; border: 2px solid #171A21;
        }

        .nb-panel {
          position: absolute; top: calc(100% + 10px); right: 0; width: 348px; max-height: 460px;
          display: flex; flex-direction: column; overflow: hidden;
          border-radius: 4px 16px 16px 16px;
          background: #EDEDEA;
          box-shadow: 0 24px 60px rgba(23,26,33,0.22);
          z-index: 60; animation: nbIn 220ms cubic-bezier(0.16,1,0.3,1);
          transform-origin: top right;
        }
        @keyframes nbIn { from { opacity: 0; transform: translateY(-6px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

        .nb-head {
          padding: 18px 18px 14px; background: #171A21; color: #F2F2F0;
          display: flex; flex-direction: column; gap: 12px;
        }
        .nb-head-top { display: flex; align-items: center; justify-content: space-between; }
        .nb-head-title { display: flex; align-items: baseline; gap: 8px; }
        .nb-head-title h4 { margin: 0; font-size: 15px; font-weight: 650; letter-spacing: -0.01em; }
        .nb-head-title span { font-size: 11px; color: #9CA3AF; font-family: 'IBM Plex Mono', monospace; }
        .nb-mark {
          display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600;
          color: #171A21; background: #43C39B; border: none; cursor: pointer; padding: 6px 10px; border-radius: 999px;
          transition: filter 150ms;
        }
        .nb-mark:hover { filter: brightness(1.08); }

        .nb-tabs { display: flex; gap: 4px; background: rgba(255,255,255,0.08); padding: 3px; border-radius: 999px; width: fit-content; }
        .nb-tab {
          font-size: 11.5px; font-weight: 600; padding: 6px 13px; border-radius: 999px;
          border: none; background: transparent; color: #9CA3AF; cursor: pointer; transition: all 150ms;
        }
        .nb-tab.active { background: #F2F2F0; color: #171A21; }

        .nb-list { overflow-y: auto; flex: 1; padding: 12px; display: flex; flex-direction: column; gap: 8px; }

        .nb-card {
          position: relative; display: flex; gap: 11px; align-items: flex-start;
          padding: 13px 14px; border-radius: 12px; background: #FFFFFF; cursor: pointer;
          border: 1px solid transparent;
          box-shadow: 0 1px 2px rgba(23,26,33,0.04);
          transition: transform 150ms, box-shadow 150ms, border-color 150ms;
          animation: cardIn 280ms cubic-bezier(0.16,1,0.3,1) both;
        }
        .nb-card:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(23,26,33,0.10); }
        .nb-card.unread { border-color: rgba(20,92,76,0.18); }
        .nb-card:hover .nb-dismiss { opacity: 1; transform: scale(1); }
        @keyframes cardIn { from { opacity: 0; transform: translateY(6px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }

        .nb-avatar {
          width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .nb-body { flex: 1; min-width: 0; }
        .nb-text { font-size: 13px; color: #171A21; margin: 0; line-height: 1.4; font-weight: 500; padding-right: 14px; }
        .nb-sub { font-size: 11.5px; color: #9AA0AC; margin: 3px 0 0; }
        .nb-foot { display: flex; align-items: center; gap: 6px; margin-top: 7px; }
        .nb-time { font-size: 10.5px; color: #B0B5BD; font-family: 'IBM Plex Mono', monospace; }
        .nb-new-chip {
          font-size: 9.5px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
          color: #145C4C; background: #E4F3EC; padding: 2px 7px; border-radius: 999px;
        }

        .nb-dismiss {
          position: absolute; top: 10px; right: 10px; width: 20px; height: 20px; border-radius: 7px;
          display: flex; align-items: center; justify-content: center; background: #F2F2F0; color: #9AA0AC;
          border: none; cursor: pointer; opacity: 0; transform: scale(0.85);
          transition: opacity 150ms, transform 150ms, background 150ms, color 150ms;
        }
        .nb-dismiss:hover { background: #BD5140; color: #fff; }

        .nb-empty {
          display: flex; flex-direction: column; align-items: center; gap: 10px;
          padding: 48px 20px; text-align: center;
        }
        .nb-empty-icon {
          width: 44px; height: 44px; border-radius: 12px; background: #FFFFFF;
          display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 2px rgba(23,26,33,0.06);
        }
        .nb-empty p { margin: 0; font-size: 13px; color: #6B7280; font-weight: 500; }
        .nb-empty span { font-size: 11px; color: #A9AEB6; }

        .nb-footer { padding: 4px 14px 14px; display: flex; justify-content: center; }
        .nb-clear {
          font-size: 11px; font-weight: 600; color: #9AA0AC; background: none; border: none;
          cursor: pointer; padding: 6px 10px; border-radius: 999px; transition: color 150ms, background 150ms;
        }
        .nb-clear:hover { color: #BD5140; background: rgba(189,81,64,0.08); }
      `}</style>

            <button
                className={`nb-trigger ${unreadCount > 0 ? 'has-unread' : ''} ${open ? 'is-open' : ''}`}
                onClick={() => setOpen((o) => !o)}
                aria-label="Notifications"
            >
                <Bell size={16} />
                {unreadCount > 0 && <span className="nb-count">{unreadCount}</span>}
            </button>

            {open && (
                <div className="nb-panel">
                    <div className="nb-head">
                        <div className="nb-head-top">
                            <div className="nb-head-title">
                                <h4>Notifications</h4>
                                {notifications.length > 0 && <span>{notifications.length} total</span>}
                            </div>
                            {unreadCount > 0 && (
                                <button onClick={markAllRead} className="nb-mark">
                                    <CheckCheck size={12} /> Mark read
                                </button>
                            )}
                        </div>
                        {notifications.length > 0 && (
                            <div className="nb-tabs">
                                <button className={`nb-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
                                <button className={`nb-tab ${filter === 'unread' ? 'active' : ''}`} onClick={() => setFilter('unread')}>
                                    Unread{unreadCount > 0 ? ` · ${unreadCount}` : ''}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="nb-list">
                        {loading ? (
                            <div className="nb-empty">
                                <span className="nb-empty-icon"><Sparkle size={18} color="#B0B5BD" /></span>
                                <p>Loading…</p>
                            </div>
                        ) : visible.length === 0 ? (
                            <div className="nb-empty">
                                <span className="nb-empty-icon"><Sparkle size={18} color="#B0B5BD" /></span>
                                <p>{filter === 'unread' ? 'No unread notifications' : "You're all caught up"}</p>
                                <span>New updates will land here</span>
                            </div>
                        ) : visible.map((n, i) => {
                            const meta = TYPE_META[n.type] || TYPE_META.system;
                            const Icon = meta.icon;
                            return (
                                <div
                                    key={n._id}
                                    className={`nb-card ${!n.read ? 'unread' : ''}`}
                                    style={{ animationDelay: `${i * 40}ms` }}
                                    onClick={() => toggleRead(n)}
                                >
                                    <span className="nb-avatar" style={{ background: meta.toneSoft }}>
                                        <Icon size={15} color={meta.tone} />
                                    </span>
                                    <div className="nb-body">
                                        <p className="nb-text">{n.text}</p>
                                        {n.sub && <p className="nb-sub">{n.sub}</p>}
                                        <div className="nb-foot">
                                            <span className="nb-time">{timeAgo(n.createdAt)}</span>
                                            {!n.read && <span className="nb-new-chip">New</span>}
                                        </div>
                                    </div>
                                    <button className="nb-dismiss" onClick={(e) => dismiss(n._id, e)} aria-label="Dismiss">
                                        <X size={11} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    {notifications.length > 0 && (
                        <div className="nb-footer">
                            <button className="nb-clear" onClick={clearAll}>Clear all</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default NotificationsBell;