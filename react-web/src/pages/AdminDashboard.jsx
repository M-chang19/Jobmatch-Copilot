import React, { useState, useRef, useCallback } from 'react';
import {
  Plane, LogOut, Plus, X, Users, Briefcase, TrendingUp, Clock,
  Pencil, Trash2, CheckCircle2, ChevronLeft, ChevronDown
} from 'lucide-react';

/* ============================================================================
   Routing is real (react-router-dom). This page is registered in App.jsx as:
     <Route path="/admin" element={<AdminDashboard />} />

   All data here (jobs, applicants) is still local mock state. When you're
   ready to connect a real backend, these four handlers are the only places
   that need real API calls:
     - handleCreateJob    -> POST /api/jobs
     - handleDeleteJob    -> DELETE /api/jobs/:id
     - handleToggleStatus -> PATCH /api/jobs/:id
     - handleStatusChange (applicant) -> PATCH /api/applications/:id
============================================================================ */

import { Link, useNavigate } from 'react-router-dom';

const APPLICANT_STAGES = ['Applied', 'Interviewing', 'Offered', 'Rejected'];

const initialJobs = [
  {
    id: 1, title: 'Senior Product Designer', location: 'Remote', level: 'Senior', salary: '$140k–$170k', status: 'Open',
    applicants: [
      { id: 1, name: 'Maya Chen', match: 92, stage: 'Interviewing' },
      { id: 2, name: 'Julian Osei', match: 84, stage: 'Applied' },
    ],
  },
  {
    id: 2, title: 'Data Analyst', location: 'New York, NY', level: 'Mid-level', salary: '$95k–$115k', status: 'Open',
    applicants: [
      { id: 3, name: 'Priya Nair', match: 81, stage: 'Applied' },
    ],
  },
  {
    id: 3, title: 'Frontend Developer', location: 'Berlin', level: 'Mid-level', salary: '€65k–€80k', status: 'Closed',
    applicants: [
      { id: 4, name: 'Tomas Berg', match: 78, stage: 'Offered' },
      { id: 5, name: 'Ines Duarte', match: 73, stage: 'Rejected' },
    ],
  },
];

function stageColor(stage) {
  if (stage === 'Offered') return { fg: '#145C4C', bg: 'rgba(20,92,76,0.10)' };
  if (stage === 'Interviewing') return { fg: '#B8862F', bg: 'rgba(184,134,47,0.10)' };
  if (stage === 'Rejected') return { fg: '#BD5140', bg: 'rgba(189,81,64,0.10)' };
  return { fg: '#6B7280', bg: 'rgba(107,114,128,0.10)' };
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

function MatchDial({ score, size = 40 }) {
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = score >= 85 ? '#145C4C' : score >= 70 ? '#B8862F' : '#9AA0AC';
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="dial" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(23,26,33,0.08)" strokeWidth="3" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <div className="dial-label" style={{ color, fontSize: 10 }}>{score}</div>
    </div>
  );
}

const emptyJobForm = { title: '', location: '', level: 'Mid-level', salary: '', description: '' };

export function AdminDashboard() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState(initialJobs);
  const [activeJobId, setActiveJobId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyJobForm);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const fireToast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const totalApplicants = jobs.reduce((sum, j) => sum + j.applicants.length, 0);
  const openJobs = jobs.filter((j) => j.status === 'Open').length;
  const activeJob = jobs.find((j) => j.id === activeJobId);

  const handleCreateJob = () => {
    if (!form.title || !form.location) { fireToast('Add at least a title and location'); return; }
    const newJob = { id: Date.now(), ...form, status: 'Open', applicants: [] };
    setJobs((prev) => [newJob, ...prev]); // integration: POST /api/jobs, then prepend response
    setForm(emptyJobForm);
    setShowForm(false);
    fireToast('Job posted');
  };

  const handleDeleteJob = (id) => {
    setJobs((prev) => prev.filter((j) => j.id !== id)); // integration: DELETE /api/jobs/:id
    if (activeJobId === id) setActiveJobId(null);
    fireToast('Listing removed');
  };

  const handleToggleStatus = (id) => {
    setJobs((prev) => prev.map((j) => j.id === id ? { ...j, status: j.status === 'Open' ? 'Closed' : 'Open' } : j)); // integration: PATCH /api/jobs/:id
  };

  const handleStatusChange = (jobId, applicantId, stage) => {
    setJobs((prev) => prev.map((j) => j.id !== jobId ? j : {
      ...j,
      applicants: j.applicants.map((a) => a.id === applicantId ? { ...a, stage } : a), // integration: PATCH /api/applications/:id
    }));
  };

  return (
    <div className="jmc">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        .jmc {
          --bg:#0B0B0C; --surface:#FFFFFF; --border:rgba(23,26,33,0.10); --border-soft:rgba(23,26,33,0.06);
          --ink:#171A21; --muted:#6B7280; --muted-soft:#9AA0AC;
          --green:#145C4C; --green-soft:rgba(20,92,76,0.08);
          --gold:#B8862F; --coral:#BD5140;
          --bg-ink:#F2F2F0; --bg-muted:#9CA3AF; --bg-border:rgba(255,255,255,0.14);
          --green-bright:#43C39B; --green-bright-soft:rgba(67,195,155,0.15);
          min-height: 100vh; width: 100%; background: var(--bg); color: var(--ink);
          font-family: 'Inter', sans-serif; box-sizing: border-box;
        }
        .jmc *, .jmc *::before, .jmc *::after { box-sizing: border-box; }
        .jmc a { text-decoration: none; color: inherit; }
        .jmc button, .jmc select { font-family: inherit; cursor: pointer; }
        .jmc input, .jmc textarea, .jmc select { font-family: inherit; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
        .focus-ring:focus-visible { outline: 2px solid var(--green); outline-offset: 2px; }
        @keyframes toastIn { from { opacity:0; transform:translate(-50%,8px);} to { opacity:1; transform:translate(-50%,0);} }
        @keyframes riseIn { from { opacity:0; transform:translateY(8px);} to { opacity:1; transform:translateY(0);} }

        .header { border-bottom: 1px solid var(--bg-border); position: sticky; top: 0; z-index: 40; background: rgba(11,11,12,0.85); backdrop-filter: blur(6px); }
        .nav { max-width: 1152px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; gap: 16px; }
        .brand { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 16px; color: var(--bg-ink); }
        .brand-icon { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 6px; background: var(--green-bright); color: #0B0B0C; }
        .brand-sub { color: var(--bg-muted); font-weight: 400; }
        .role-badge { font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; background: var(--green-bright-soft); color: var(--green-bright); padding: 3px 9px; border-radius: 999px; margin-left: 4px; }
        .btn-logout { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; border: 1px solid var(--bg-border); padding: 7px 14px; font-size: 12px; font-weight: 500; background: transparent; color: var(--bg-ink); }
        .btn-logout:hover { background: rgba(255,255,255,0.08); }

        .main { max-width: 1152px; margin: 0 auto; padding: 40px 24px; }
        .eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: var(--bg-muted); margin: 0 0 8px; }
        .h1 { font-size: clamp(26px,4vw,34px); font-weight: 600; letter-spacing: -0.01em; margin: 0; color: var(--bg-ink); }
        .top-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 32px; }
        .btn-primary { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; padding: 11px 20px; font-size: 13px; font-weight: 600; background: var(--green); color: #fff; border: none; }

        .stat-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 32px; }
        @media (max-width: 800px) { .stat-row { grid-template-columns: 1fr 1fr; } }
        .stat-card { border-radius: 14px; border: 1px solid var(--border); background: var(--surface); padding: 18px; }
        .stat-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
        .stat-icon { width: 30px; height: 30px; border-radius: 8px; background: var(--green-soft); display: flex; align-items: center; justify-content: center; }
        .stat-value { font-size: 22px; font-weight: 600; }
        .stat-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.03em; margin-top: 2px; }

        .panel { border-radius: 16px; border: 1px solid var(--border); background: var(--surface); overflow: hidden; }
        .panel-header { display: flex; align-items: center; justify-content: space-between; padding: 18px 20px; border-bottom: 1px solid var(--border-soft); }
        .panel-title { font-size: 14px; font-weight: 600; margin: 0; }
        .back-link { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--muted); }
        .back-link:hover { color: var(--ink); }

        .job-row { display: flex; align-items: center; gap: 16px; padding: 16px 20px; border-bottom: 1px solid var(--border-soft); animation: riseIn 300ms ease-out; }
        .job-row:last-child { border-bottom: none; }
        .job-row-info { flex: 1; min-width: 0; cursor: pointer; }
        .job-row-title { font-size: 14px; font-weight: 500; margin: 0; }
        .job-row-meta { font-size: 12px; color: var(--muted); margin: 3px 0 0; }
        .status-pill { font-size: 10px; text-transform: uppercase; letter-spacing: 0.03em; padding: 3px 10px; border-radius: 999px; border: none; font-weight: 600; }
        .status-open { background: var(--green-soft); color: var(--green); }
        .status-closed { background: rgba(107,114,128,0.12); color: var(--muted); }
        .applicant-count { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--muted); font-family: 'IBM Plex Mono', monospace; }
        .job-row-actions { display: flex; align-items: center; gap: 2px; }
        .icon-btn { padding: 7px; border-radius: 8px; border: none; background: transparent; display: flex; }
        .icon-btn:hover { background: rgba(0,0,0,0.06); }

        .applicant-row { display: flex; align-items: center; gap: 14px; padding: 14px 20px; border-bottom: 1px solid var(--border-soft); }
        .applicant-row:last-child { border-bottom: none; }
        .applicant-name { font-size: 14px; font-weight: 500; margin: 0; flex: 1; }
        .stage-select { border-radius: 999px; border: none; padding: 5px 26px 5px 12px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.02em; appearance: none; background-repeat: no-repeat; background-position: right 8px center; background-size: 12px; }

        .empty { text-align: center; padding: 48px 20px; color: var(--muted); font-size: 14px; }

        .modal-overlay { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(23,26,33,0.35); }
        .modal-box { width: 100%; max-width: 460px; max-height: 88vh; overflow-y: auto; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
        .modal-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
        .modal-title { font-size: 16px; font-weight: 600; margin: 0; }
        .close-btn { padding: 4px; border-radius: 6px; border: none; background: transparent; color: var(--muted); display: flex; }
        .field-label { display: block; font-size: 12px; font-weight: 500; margin-bottom: 6px; color: var(--muted); }
        .field-input { width: 100%; border-radius: 8px; border: 1px solid var(--border); padding: 9px 12px; font-size: 14px; background: #fff; color: var(--ink); margin-bottom: 14px; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        textarea.field-input { resize: none; }
        .modal-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 4px; }
        .btn-cancel { border-radius: 8px; border: 1px solid var(--border); padding: 9px 16px; font-size: 12px; font-weight: 500; background: transparent; color: var(--ink); }
        .btn-save { border-radius: 8px; border: none; padding: 9px 16px; font-size: 12px; font-weight: 500; background: var(--green); color: #fff; }

        .dial { position: relative; flex-shrink: 0; }
        .dial-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-weight: 600; font-family: 'IBM Plex Mono', monospace; }
        .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 70; display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 11px 18px; font-size: 14px; font-weight: 500; box-shadow: 0 10px 30px rgba(0,0,0,0.2); background: var(--ink); color: #fff; animation: toastIn 260ms ease-out; }
      `}</style>

      <header className="header">
        <nav className="nav">
          <Link to="/" className="brand focus-ring">
            <span className="brand-icon"><Plane size={13} /></span>
            JobMatch <span className="brand-sub">Copilot</span>
            <span className="role-badge">Recruiter</span>
          </Link>
          <button onClick={() => navigate('/')} className="btn-logout focus-ring"><LogOut size={13} /> Logout</button>
        </nav>
      </header>

      <main className="main">
        <div className="top-row">
          <div>
            <p className="eyebrow font-mono">Recruiter tools</p>
            <h1 className="h1 font-display">Hiring overview</h1>
          </div>
          {!activeJob && (
            <button onClick={() => setShowForm(true)} className="btn-primary focus-ring">
              <Plus size={15} /> Post a role
            </button>
          )}
        </div>

        <div className="stat-row">
          <StatCard icon={Briefcase} label="Open roles" value={openJobs} />
          <StatCard icon={Users} label="Total applicants" value={totalApplicants} />
          <StatCard icon={TrendingUp} label="Interviewing" value={jobs.flatMap((j) => j.applicants).filter((a) => a.stage === 'Interviewing').length} />
          <StatCard icon={Clock} label="Avg. time to fill" value="18d" />
        </div>

        {!activeJob ? (
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title font-display">Job listings</h2>
            </div>
            {jobs.length === 0 ? (
              <div className="empty">No listings yet. Post your first role to get started.</div>
            ) : jobs.map((job) => (
              <div key={job.id} className="job-row">
                <div className="job-row-info" onClick={() => setActiveJobId(job.id)}>
                  <p className="job-row-title">{job.title}</p>
                  <p className="job-row-meta">{job.location} • {job.level} • {job.salary || 'Salary not set'}</p>
                </div>
                <span className="applicant-count font-mono"><Users size={12} />{job.applicants.length}</span>
                <button onClick={() => handleToggleStatus(job.id)} className={`status-pill ${job.status === 'Open' ? 'status-open' : 'status-closed'} focus-ring`}>
                  {job.status}
                </button>
                <div className="job-row-actions">
                  <button className="icon-btn focus-ring" title="Edit" style={{ color: 'var(--muted)' }}><Pencil size={14} /></button>
                  <button onClick={() => handleDeleteJob(job.id)} className="icon-btn focus-ring" title="Delete" style={{ color: 'var(--coral, #BD5140)' }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="panel">
            <div className="panel-header">
              <button onClick={() => setActiveJobId(null)} className="back-link focus-ring"><ChevronLeft size={14} /> All listings</button>
              <h2 className="panel-title font-display">{activeJob.title} — Applicants</h2>
            </div>
            {activeJob.applicants.length === 0 ? (
              <div className="empty">No applicants yet for this role.</div>
            ) : activeJob.applicants.map((a) => {
              const c = stageColor(a.stage);
              return (
                <div key={a.id} className="applicant-row">
                  <MatchDial score={a.match} />
                  <p className="applicant-name">{a.name}</p>
                  <select
                    value={a.stage}
                    onChange={(e) => handleStatusChange(activeJob.id, a.id, e.target.value)}
                    className="stage-select focus-ring"
                    style={{ background: c.bg, color: c.fg }}
                  >
                    {APPLICANT_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ---------- POST JOB MODAL ---------- */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3 className="modal-title font-display">Post a new role</h3>
              <button onClick={() => setShowForm(false)} className="close-btn focus-ring"><X size={16} /></button>
            </div>
            <label className="field-label">Job title</label>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="field-input focus-ring" placeholder="e.g. Senior Backend Engineer" />
            <div className="field-row">
              <div>
                <label className="field-label">Location</label>
                <input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} className="field-input focus-ring" placeholder="Remote" />
              </div>
              <div>
                <label className="field-label">Level</label>
                <select value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))} className="field-input focus-ring">
                  <option>Entry-level</option><option>Mid-level</option><option>Senior</option><option>Lead</option>
                </select>
              </div>
            </div>
            <label className="field-label">Salary range</label>
            <input value={form.salary} onChange={(e) => setForm((f) => ({ ...f, salary: e.target.value }))} className="field-input focus-ring" placeholder="$100k–$130k" />
            <label className="field-label">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={4} className="field-input focus-ring" placeholder="What will this person work on?" />
            <div className="modal-actions">
              <button onClick={() => setShowForm(false)} className="btn-cancel focus-ring">Cancel</button>
              <button onClick={handleCreateJob} className="btn-save focus-ring">Post role</button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} />
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon"><Icon size={14} color="#145C4C" /></span>
      </div>
      <div className="stat-value font-mono">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default AdminDashboard;
