import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, ArrowRight, Briefcase, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Drop-in replacement for the old plain LoginForm/SignupForm.
 * Renders a single card with a tab switcher between the two modes.
 *
 * Usage:
 *   <AuthCard onSuccess={(user) => navigate('/dashboard')} />
 *   <AuthCard defaultMode="signup" onSuccess={...} />
 */
export default function AuthCard({ defaultMode = 'login', onSuccess }) {
    const [mode, setMode] = useState(defaultMode); // 'login' | 'signup'

    return (
        <div style={styles.wrap}>
            <div style={styles.panel}>
                <div style={styles.panelInner}>
                    <div style={styles.mark}>
                        <MatchMark />
                    </div>
                    <div style={styles.panelTitle}>JobMatch</div>
                    <p style={styles.panelCopy}>
                        {mode === 'login'
                            ? 'Pick up where you left off. Your saved roles and applications are waiting.'
                            : 'Tell us who you are, and we\u2019ll start narrowing the field to roles worth your time.'}
                    </p>
                </div>
            </div>

            <div style={styles.formSide}>
                <div style={styles.tabs}>
                    <button
                        style={{ ...styles.tab, ...(mode === 'login' ? styles.tabActive : {}) }}
                        onClick={() => setMode('login')}
                        type="button"
                    >
                        Log in
                    </button>
                    <button
                        style={{ ...styles.tab, ...(mode === 'signup' ? styles.tabActive : {}) }}
                        onClick={() => setMode('signup')}
                        type="button"
                    >
                        Sign up
                    </button>
                </div>

                {mode === 'login' ? (
                    <LoginFields onSuccess={onSuccess} />
                ) : (
                    <SignupFields onSuccess={onSuccess} />
                )}
            </div>
        </div>
    );
}

/* ---------- Signature mark: two nodes converging (the "match") ---------- */
function MatchMark() {
    return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <circle cx="12" cy="12" r="6" fill="#EAF4F1" fillOpacity="0.9" />
            <circle cx="28" cy="28" r="6" fill="#EAF4F1" fillOpacity="0.9" />
            <path d="M16.5 16.5L23.5 23.5" stroke="#EAF4F1" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="20" r="2.5" fill="#F5A524" />
        </svg>
    );
}

/* ---------- Field primitive ---------- */
function Field({ icon: Icon, ...props }) {
    return (
        <div style={styles.fieldWrap}>
            <Icon size={16} strokeWidth={1.75} color="#8A948F" style={styles.fieldIcon} />
            <input style={styles.fieldInput} {...props} />
        </div>
    );
}

/* ---------- Login ---------- */
function LoginFields({ onSuccess }) {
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
            <Field icon={Mail} type="email" placeholder="Email address" value={email}
                onChange={(e) => setEmail(e.target.value)} required />
            <Field icon={Lock} type="password" placeholder="Password" value={password}
                onChange={(e) => setPassword(e.target.value)} required />

            {error && <div style={styles.error}>{error}</div>}

            <button type="submit" disabled={submitting} style={styles.submit}>
                {submitting ? 'Logging in...' : 'Log in'}
                {!submitting && <ArrowRight size={16} />}
            </button>
        </form>
    );
}

/* ---------- Signup ---------- */
function SignupFields({ onSuccess }) {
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
            <Field icon={UserIcon} placeholder="Full name" value={name}
                onChange={(e) => setName(e.target.value)} required />
            <Field icon={Mail} type="email" placeholder="Email address" value={email}
                onChange={(e) => setEmail(e.target.value)} required />
            <Field icon={Lock} type="password" placeholder="Password (min. 8 characters)" value={password}
                onChange={(e) => setPassword(e.target.value)} minLength={8} required />

            <div style={styles.roleRow}>
                <RoleOption
                    icon={Search}
                    label="Job seeker"
                    active={role === 'job_seeker'}
                    onClick={() => setRole('job_seeker')}
                />
                <RoleOption
                    icon={Briefcase}
                    label="Employer"
                    active={role === 'employer'}
                    onClick={() => setRole('employer')}
                />
            </div>

            {error && <div style={styles.error}>{error}</div>}

            <button type="submit" disabled={submitting} style={styles.submit}>
                {submitting ? 'Creating account...' : 'Create account'}
                {!submitting && <ArrowRight size={16} />}
            </button>
        </form>
    );
}

function RoleOption({ icon: Icon, label, active, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            style={{ ...styles.roleOption, ...(active ? styles.roleOptionActive : {}) }}
        >
            <Icon size={16} strokeWidth={1.75} color={active ? '#0F6B5C' : '#8A948F'} />
            {label}
        </button>
    );
}

const styles = {
    wrap: {
        display: 'flex',
        maxWidth: 720,
        margin: '0 auto',
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: '0 20px 50px rgba(20,26,24,0.12)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    panel: {
        flex: '0 0 42%',
        background: 'linear-gradient(160deg, #0F6B5C 0%, #0B4E43 100%)',
        display: 'flex',
        alignItems: 'flex-end',
        padding: 32,
    },
    panelInner: { display: 'flex', flexDirection: 'column', gap: 10 },
    mark: { marginBottom: 8 },
    panelTitle: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: 26,
        fontWeight: 700,
        color: '#FFFFFF',
        letterSpacing: '-0.01em',
    },
    panelCopy: { fontSize: 13.5, lineHeight: 1.55, color: '#CFE6DF', margin: 0, maxWidth: 220 },

    formSide: { flex: 1, background: '#FFFFFF', padding: '32px 32px' },
    tabs: {
        display: 'flex',
        background: '#F2F4F3',
        borderRadius: 999,
        padding: 4,
        marginBottom: 24,
    },
    tab: {
        flex: 1,
        border: 'none',
        background: 'none',
        padding: '9px 0',
        borderRadius: 999,
        fontSize: 13.5,
        fontWeight: 600,
        color: '#5B6B66',
        cursor: 'pointer',
        transition: 'background 0.15s ease, color 0.15s ease',
    },
    tabActive: { background: '#FFFFFF', color: '#0F6B5C', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },

    form: { display: 'flex', flexDirection: 'column', gap: 12 },
    fieldWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
    fieldIcon: { position: 'absolute', left: 12 },
    fieldInput: {
        width: '100%',
        padding: '11px 12px 11px 36px',
        borderRadius: 10,
        border: '1px solid #E3E7E4',
        fontSize: 14,
        fontFamily: 'inherit',
        boxSizing: 'border-box',
        outline: 'none',
        color: '#141A18',
        background: '#FAFBFA',
    },

    roleRow: { display: 'flex', gap: 8, marginTop: 2 },
    roleOption: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '9px 0',
        borderRadius: 10,
        border: '1px solid #E3E7E4',
        background: '#FAFBFA',
        color: '#5B6B66',
        fontSize: 13,
        fontWeight: 600,
        cursor: 'pointer',
    },
    roleOptionActive: { borderColor: '#0F6B5C', background: '#EAF4F1', color: '#0F6B5C' },

    error: {
        fontSize: 12.5,
        color: '#C0392B',
        background: '#FBEAE8',
        padding: '8px 10px',
        borderRadius: 8,
    },
    submit: {
        marginTop: 4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '12px 16px',
        borderRadius: 10,
        border: 'none',
        background: '#0F6B5C',
        color: '#FFFFFF',
        fontWeight: 600,
        fontSize: 14.5,
        cursor: 'pointer',
        transition: 'background 0.15s ease',
    },
};