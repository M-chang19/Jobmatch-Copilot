import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Plane } from 'lucide-react';
import { api } from '../api';
import { AuthContext } from '../AuthContext';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { setUser, setToken } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await api.login(email, password);
            if (result.error) {
                setError(result.error);
            } else {
                setToken(result.token);
                setUser(result.user);
                navigate('/');
            }
        } catch (err) {
            setError('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="jmc-auth">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .jmc-auth {
          --bg:#0B0B0C; --surface:#FFFFFF; --border:rgba(255,255,255,0.14);
          --green-bright:#43C39B; --green-soft:rgba(67,195,155,0.15);
          --ink:#171A21; --muted:#6B7280; --muted-soft:#9AA0AC;
          --bg-ink:#F2F2F0; --bg-muted:#9CA3AF; --coral:#BD5140; --coral-soft:rgba(189,81,64,0.12);
          min-height: 100vh; width: 100%; background: var(--bg);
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
          background: var(--surface); border: 1px solid rgba(23,26,33,0.08);
          box-shadow: 0 24px 60px rgba(0,0,0,0.35); padding: 36px 32px;
        }
        .auth-brand {
          display: flex; align-items: center; gap: 8px; margin-bottom: 22px;
          font-size: 13px; font-weight: 600; color: var(--ink);
        }
        .auth-brand-icon {
          display: flex; align-items: center; justify-content: center;
          width: 26px; height: 26px; border-radius: 6px;
          background: var(--green-bright); color: #0B0B0C; flex-shrink: 0;
        }
        .auth-eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--green-bright); margin: 0 0 10px; }
        .auth-card h1 { font-size: 26px; font-weight: 600; margin: 0 0 6px; letter-spacing: -0.01em; color: var(--ink); }
        .auth-subtitle { font-size: 13.5px; color: var(--muted); margin: 0 0 26px; }

        .auth-form { display: flex; flex-direction: column; gap: 14px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 12.5px; font-weight: 600; color: var(--ink); }
        .form-group input {
          width: 100%; padding: 11px 13px; border-radius: 9px;
          border: 1px solid rgba(23,26,33,0.14); font-size: 14px;
          background: #FAFAF9; color: var(--ink); outline: none;
          transition: border-color 150ms;
        }
        .form-group input:focus { border-color: var(--green-bright); }

        .error {
          font-size: 12.5px; color: var(--coral); background: var(--coral-soft);
          padding: 9px 12px; border-radius: 8px; margin: 0;
        }

        .btn-primary {
          display: flex; align-items: center; justify-content: center; gap: 6px;
          border-radius: 999px; border: none; padding: 13px 18px;
          font-size: 14px; font-weight: 600; background: var(--green-bright);
          color: #0B0B0C; margin-top: 4px; transition: transform 150ms;
        }
        .btn-primary:hover { transform: translateY(-1px); }
        .btn-primary:disabled { opacity: 0.7; cursor: default; transform: none; }

        .auth-footer { text-align: center; font-size: 13px; color: var(--muted); margin: 22px 0 0; }
        .auth-footer a { color: var(--green-bright); font-weight: 600; }
        .auth-footer a:hover { text-decoration: underline; }
      `}</style>

            <div className="auth-card">
                <div className="auth-brand">
                    <span className="auth-brand-icon"><Plane size={13} /></span>
                    JobMatch <span style={{ color: 'var(--muted)', fontWeight: 400 }}>Copilot</span>
                </div>

                <p className="auth-eyebrow font-mono">Welcome back</p>
                <h1 className="font-display">Sign in to Copilot</h1>
                <p className="auth-subtitle">Sign in to explore job opportunities.</p>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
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

                    {error && <p className="error">{error}</p>}

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign in'}
                        {!loading && <ArrowRight size={15} />}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account? <Link to="/signup">Create one</Link>
                </p>
            </div>
        </div>
    );
}