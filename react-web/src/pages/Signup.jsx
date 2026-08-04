import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Plane } from 'lucide-react';
import { api } from '../apiClient';
import { AuthContext } from '../context/AuthContext';

export function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { setUser, setToken } = useContext(AuthContext);
    const navigate = useNavigate();

    const requirements = [
        { label: 'At least 8 characters', met: password.length >= 8 },
        { label: 'Passwords match', met: password.length > 0 && password === confirmPassword },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        setLoading(true);
        try {
            // NOTE: assumes api.signup(name, email, password) mirrors api.login's
            // { token, user, error } shape. Adjust the call/args if your api.js differs.
            const result = await api.signup(name, email, password);
            if (result.error) {
                setError(result.error);
            } else {
                setToken(result.token);
                setUser(result.user);
                navigate('/');
            }
        } catch (err) {
            setError('Signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="jmc-auth">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .jmc-auth {
          --bg:#060b16; --surface: rgba(255,255,255,0.06); --border: rgba(255,255,255,0.12);
          --primary:#5b7cff; --primary-2:#4de2ff;
          --text:#eef4ff; --muted:#91a7c5; --muted-soft:#6c84a0;
          --danger:#ff7f7f; --danger-soft:rgba(255,127,127,0.16);
          min-height: 100vh; width: 100%; background: radial-gradient(circle at top left, rgba(79,219,255,0.12), transparent 22%), linear-gradient(180deg, #07101f 0%, #050914 45%, #081423 100%);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Inter', sans-serif; padding: 40px 20px; box-sizing: border-box;
        }
        .jmc-auth *, .jmc-auth *::before, .jmc-auth *::after { box-sizing: border-box; }
        .jmc-auth a { text-decoration: none; }
        .jmc-auth button { font-family: inherit; cursor: pointer; }
        .jmc-auth input { font-family: inherit; }
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }

        .auth-card {
          width: 100%; max-width: 400px; border-radius: 18px;
          background: var(--surface); border: 1px solid var(--border);
          box-shadow: 0 24px 60px rgba(0,0,0,0.35); padding: 36px 32px;
        }
        .auth-brand {
          display: flex; align-items: center; gap: 8px; margin-bottom: 22px;
          font-size: 13px; font-weight: 600; color: var(--text);
        }
        .auth-brand-icon {
          display: flex; align-items: center; justify-content: center;
          width: 26px; height: 26px; border-radius: 6px;
          background: var(--primary-2); color: #050914; flex-shrink: 0;
        }
        .auth-eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--primary); margin: 0 0 10px; }
        .auth-card h1 { font-size: 26px; font-weight: 600; margin: 0 0 6px; letter-spacing: -0.01em; color: var(--text); }
        .auth-subtitle { font-size: 13.5px; color: var(--muted); margin: 0 0 26px; }

        .auth-form { display: flex; flex-direction: column; gap: 14px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 12.5px; font-weight: 600; color: var(--text); }
        .form-group input {
          width: 100%; padding: 11px 13px; border-radius: 9px;
          border: 1px solid rgba(255,255,255,0.14); font-size: 14px;
          background: rgba(255,255,255,0.05); color: var(--text); outline: none;
          transition: border-color 150ms, background 150ms;
        }
        .form-group input::placeholder { color: rgba(255,255,255,0.65); }
        .form-group input:focus { border-color: var(--primary); background: rgba(255,255,255,0.08); }

        .req-list { display: flex; flex-direction: column; gap: 4px; margin-top: -4px; }
        .req-row { display: flex; align-items: center; gap: 6px; font-size: 12px; font-family: 'IBM Plex Mono', monospace; }

        .error {
          font-size: 12.5px; color: var(--danger); background: var(--danger-soft);
          padding: 9px 12px; border-radius: 8px; margin: 0;
        }

        .btn-primary {
          display: flex; align-items: center; justify-content: center; gap: 6px;
          border-radius: 999px; border: none; padding: 13px 18px;
          font-size: 14px; font-weight: 600; background: linear-gradient(135deg, var(--primary), var(--primary-2));
          color: #ffffff; margin-top: 4px; transition: transform 150ms;
        }
        .btn-primary:hover { transform: translateY(-1px); }
        .btn-primary:disabled { opacity: 0.7; cursor: default; transform: none; }

        .auth-footer { text-align: center; font-size: 13px; color: var(--muted); margin: 22px 0 0; }
        .auth-footer a { color: var(--primary-2); font-weight: 600; }
        .auth-footer a:hover { text-decoration: underline; }
      `}</style>

            <div className="auth-card">
                <div className="auth-brand">
                    <span className="auth-brand-icon"><Plane size={13} /></span>
                    JobMatch <span style={{ color: 'var(--muted)', fontWeight: 400 }}>Copilot</span>
                </div>

                <p className="auth-eyebrow font-mono">Create account</p>
                <h1 className="font-display">Create your account</h1>
                <p className="auth-subtitle">Start discovering your next opportunity.</p>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="name">Full name</label>
                        <input
                            id="name"
                            type="text"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email address</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="your@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm password</label>
                        <input
                            id="confirmPassword"
                            type="password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>

                    {password.length > 0 && (
                        <div className="req-list">
                            {requirements.map((r) => (
                                <div key={r.label} className="req-row">
                                    <CheckCircle2
                                        size={13}
                                        strokeWidth={2}
                                        color={r.met ? '#43C39B' : '#9AA0AC'}
                                        fill={r.met ? 'rgba(67,195,155,0.15)' : 'none'}
                                    />
                                    <span style={{ color: r.met ? 'var(--ink)' : 'var(--muted)' }}>{r.label}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {error && <p className="error">{error}</p>}

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create account'}
                        {!loading && <ArrowRight size={15} />}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}