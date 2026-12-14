import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Field, Link, ErrorMessage } from '../components/UI';

function Register({ db, onRegister }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [establishmentId, setEstablishmentId] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchParams] = useSearchParams();
    const next = searchParams.get('next');

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (!name.trim()) {
            setError('Enter your name.');
            return;
        }
        if (password !== confirm) {
            setError('Passwords do not match.');
            return;
        }
        const input = {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            establishmentId: establishmentId,
            password: password
        };
        setLoading(true);
        try {
            await onRegister(input, next);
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
                <h2>Create an account</h2>
                <p>Join your establishment and share daily journeys.</p>
                <form className="stack" onSubmit={handleSubmit}>
                    <Field label="Full name" name="name" required maxLength={80} autoComplete="name" value={name} onChange={e => setName(e.target.value)} />
                    <Field label="Email" name="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
                    <Field label="Establishment">
                        <select name="establishmentId" required value={establishmentId} onChange={e => setEstablishmentId(e.target.value)}>
                            <option value="" disabled>Select your establishment</option>
                            {db.establishments.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </Field>
                    <Field label="Password" name="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
                    <Field label="Confirm password" name="confirm" type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} />
                    <ErrorMessage error={error} />
                    <button disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
                </form>
                <p className="small">Already a member? <Link className="text-link" to={'/login' + (next ? '?next=' + encodeURIComponent(next) : '')}>Log in</Link></p>
            </div>
        </section>
    );
}
export default Register;
