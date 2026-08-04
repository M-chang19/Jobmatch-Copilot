import React, { useState } from 'react';
import { User, Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Full signup page — matches your existing fields (Full Name, Email,
 * Password, Confirm Password) with a professional layout instead of
 * the default dark gradient card.
 *
 * Usage (e.g. in your router):
 *   <Route path="/signup" element={<SignupPage onSuccess={() => navigate('/dashboard')} />} />
 */
export default function SignupPage({ onSuccess, onSwitchToLogin }) {
    const { signup } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const requirements = [
        { label: 'At least 8 characters', met: password.length >= 8 },
        { label: 'Passwords match', met: password.length > 0 && password === confirmPassword },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            return setError('Passwords do not match');
        }
        if (password.length < 8) {
            return setError('Password must be at least 8 characters');
        }

        setSubmitting(true);
        try {
            const user = await signup(name, email, password, 'job_seeker');
            onSuccess?.(user);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.eyebrow}>JobMatch</div>
                <h1 style={styles.title}>Create your account</h1>
                <p style={styles.subtitle}>Start discovering roles matched to your skills.</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <FieldGroup label="Full name" icon={User}>
                        <input
                            style={styles.input}
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </FieldGroup>

                    <FieldGroup label="Email" icon={Mail}>
                        <input
                            style={styles.input}
                            type="email"
                            placeholder="you@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </FieldGroup>

                    <FieldGroup label="Password" icon={Lock}>
                        <input
                            style={styles.input}
                            type="password"
                            placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </FieldGroup>

                    <FieldGroup label="Confirm password" icon={Lock}>
                        <input
                            style={styles.input}
                            type="password"
                            placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </FieldGroup>

                    {password.length > 0 && (
                        <div style={styles.requirements}>
                            {requirements.map((r) => (
                                <div key={r.label} style={styles.reqRow}>
                                    <CheckCircle2
                                        size={14}
                                        strokeWidth={2}
                                        color={r.met ? '#0F6B5C' : '#C7CCC9'}
                                        fill={r.met ? '#EAF4F1' : 'none'}
                                    />
                                    <span style={{ color: r.met ? '#3E4A46' : '#8A948F' }}>{r.label}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {error && <div style={styles.error}>{error}</div>}

                    <button type="submit" disabled={submitting} style={styles.submit}>
                        {submitting ? 'Creating account...' : 'Create account'}
                        {!submitting && <ArrowRight size={16} />}
                    </button>
                </form>

                <p style={styles.switchLine}>
                    Already have an account?{' '}
                    <button type="button" onClick={onSwitchToLogin} style={styles.switchLink}>
                        Sign in
                    </button>
                </p>
            </div>
        </div>
    );
}

function FieldGroup({ label, icon: Icon, children }) {
    return (
        <div style={styles.fieldGroup}>
            <label style={styles.label}>{label}</label>
            <div style={styles.inputWrap}>
                <Icon size={16} strokeWidth={1.75} color="#8A948F" style={styles.inputIcon} />
                {React.cloneElement(children, {
                    style: { ...styles.input, ...children.props.style },
                })}
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#F5F7F6',
        padding: 24,
        fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    card: {
        width: '100%',
        maxWidth: 420,
        background: '#FFFFFF',
        borderRadius: 16,
        border: '1px solid #E3E7E4',
        boxShadow: '0 16px 40px rgba(20,26,24,0.08)',
        padding: '36px 32px',
    },
    eyebrow: {
        fontSize: 12.5,
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: '#0F6B5C',
        marginBottom: 8,
    },
    title: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: 26,
        fontWeight: 700,
        color: '#141A18',
        margin: '0 0 6px',
        letterSpacing: '-0.01em',
    },
    subtitle: { fontSize: 14, color: '#5B6B66', margin: '0 0 24px' },

    form: { display: 'flex', flexDirection: 'column', gap: 16 },
    fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
    label: { fontSize: 13, fontWeight: 600, color: '#3E4A46' },
    inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
    inputIcon: { position: 'absolute', left: 12 },
    input: {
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

    requirements: { display: 'flex', flexDirection: 'column', gap: 4, marginTop: -6 },
    reqRow: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 },

    error: {
        fontSize: 12.5,
        color: '#C0392B',
        background: '#FBEAE8',
        padding: '9px 12px',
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
    },
    switchLine: { textAlign: 'center', fontSize: 13.5, color: '#5B6B66', marginTop: 20 },
    switchLink: {
        background: 'none',
        border: 'none',
        padding: 0,
        color: '#0F6B5C',
        fontWeight: 600,
        fontSize: 13.5,
        cursor: 'pointer',
        textDecoration: 'underline',
    },
};