import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

/* ---------- Login Form ---------- */

export function LoginForm({ onSuccess }) {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const user = await login(email, password);
            onSuccess?.(user);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={styles.form}>
            <h2 style={styles.title}>Log in</h2>

            <label style={styles.label}>Email</label>
            <input
                style={styles.input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <label style={styles.label}>Password</label>
            <input
                style={styles.input}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />

            {error && <div style={styles.error}>{error}</div>}

            <button type="submit" disabled={submitting} style={styles.button}>
                {submitting ? 'Logging in...' : 'Log in'}
            </button>
        </form>
    );
}

/* ---------- Signup Form ---------- */

export function SignupForm({ onSuccess }) {
    const { signup } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('job_seeker');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const user = await signup(name, email, password, role);
            onSuccess?.(user);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={styles.form}>
            <h2 style={styles.title}>Create account</h2>

            <label style={styles.label}>Full name</label>
            <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} required />

            <label style={styles.label}>Email</label>
            <input
                style={styles.input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <label style={styles.label}>Password</label>
            <input
                style={styles.input}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
            />
            <div style={styles.hint}>At least 8 characters</div>

            <label style={styles.label}>I am a...</label>
            <div style={styles.roleRow}>
                <label style={styles.roleOption}>
                    <input
                        type="radio"
                        name="role"
                        value="job_seeker"
                        checked={role === 'job_seeker'}
                        onChange={() => setRole('job_seeker')}
                    />
                    Job seeker
                </label>
                <label style={styles.roleOption}>
                    <input
                        type="radio"
                        name="role"
                        value="employer"
                        checked={role === 'employer'}
                        onChange={() => setRole('employer')}
                    />
                    Employer
                </label>
            </div>

            {error && <div style={styles.error}>{error}</div>}

            <button type="submit" disabled={submitting} style={styles.button}>
                {submitting ? 'Creating account...' : 'Sign up'}
            </button>
        </form>
    );
}

const styles = {
    form: {
        display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360,
        fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    title: { fontSize: 20, fontWeight: 700, color: '#141A18', margin: '0 0 8px' },
    label: { fontSize: 13, fontWeight: 600, color: '#3E4A46', marginTop: 4 },
    input: {
        padding: '9px 12px', borderRadius: 8, border: '1px solid #E3E7E4',
        fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box',
    },
    hint: { fontSize: 12, color: '#8A948F', marginTop: -4 },
    roleRow: { display: 'flex', gap: 16 },
    roleOption: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: '#3E4A46', cursor: 'pointer' },
    error: { color: '#C0392B', fontSize: 13, marginTop: 4 },
    button: {
        marginTop: 8, padding: '10px 16px', borderRadius: 8, border: 'none',
        background: '#0F6B5C', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14,
    },
};