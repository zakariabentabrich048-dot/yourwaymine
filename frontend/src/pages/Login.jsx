import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Field, Link, ErrorMessage } from '../components/UI';

function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchParams] = useSearchParams();
    const next = searchParams.get('next');

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await onLogin({ email: email.trim(), password: password }, next);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="soft auth-section">
            <div className="auth-card">
                <div className="eyebrow">YourWayMine community</div>
                <h2>Welcome back</h2>
                <p>Access your rides and reservations.</p>
                <form className="stack" onSubmit={handleSubmit}>
                    <Field label="Email" name="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
                    <Field label="Password" name="password" type="password" required minLength={8} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
                    <ErrorMessage error={error} />
                    <button disabled={loading}>{loading ? 'Signing in…' : 'Log in'}</button>
                </form>
                <p className="small">New here? <Link className="text-link" to={'/register' + (next ? '?next=' + encodeURIComponent(next) : '')}>Create an account</Link></p>
            </div>
        </section>
    );
}
export default Login;
