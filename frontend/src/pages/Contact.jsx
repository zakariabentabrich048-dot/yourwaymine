import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import '../styles/contact.css';

function Contact() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        if (sending) return;
        setError('');
        setSuccess('');
        setSending(true);
        try {
            await api.contact({ name, email, subject, message });
            setSuccess('Your message has been received. Thank you for contacting us!');
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="contact-page">
            <section className="contact-intro">
                <div className="wrap">
                    <div className="eyebrow">WE ARE HERE TO HELP</div>
                    <h1>Contact <span>us.</span></h1>
                    <p>Have a question about YourWayMine? Need help with a ride or want to share feedback? Send us a message.</p>
                </div>
            </section>
            <section className="contact-body">
                <div className="wrap contact-grid">
                    <aside className="contact-aside">
                        <h2>Let's talk.</h2>
                        <p>We want to make every shared journey easier.</p>
                        <div className="contact-help-card">
                            <h3>Ride and booking support</h3>
                            <p>Get help with reservations, cancellations and finding a ride.</p>
                            <Link to="/how">How it works →</Link>
                        </div>
                        <div className="contact-help-card">
                            <h3>Account questions</h3>
                            <p>Find answers about registration, your account and using YourWayMine.</p>
                            <Link to="/faq">Read our FAQs →</Link>
                        </div>
                        <div className="contact-help-card">
                            <h3>Feedback and suggestions</h3>
                            <p>Tell us how we can improve your carpooling experience using the form.</p>
                        </div>
                    </aside>
                    <div className="contact-form-card">
                        <h2>Send us a message</h2>
                        <p>All fields are required.</p>
                        {success && <div className="info" role="status">{success}</div>}
                        {error && <div className="error" role="alert">{error}</div>}
                        <form className="contact-form" onSubmit={handleSubmit}>
                            <div className="contact-fields">
                                <label className="field" htmlFor="contact-name">Full name
                                    <input id="contact-name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" maxLength={80} required />
                                </label>
                                <label className="field" htmlFor="contact-email">Email address
                                    <input id="contact-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" maxLength={254} required />
                                </label>
                            </div>
                            <label className="field" htmlFor="contact-subject">Subject
                                <select id="contact-subject" value={subject} onChange={e => setSubject(e.target.value)} required>
                                    <option value="">Choose a subject</option>
                                    <option>Ride or reservation</option>
                                    <option>Account support</option>
                                    <option>Technical issue</option>
                                    <option>Feedback or suggestion</option>
                                    <option>Other</option>
                                </select>
                            </label>
                            <label className="field" htmlFor="contact-message">Your message
                                <textarea id="contact-message" rows={6} value={message} onChange={e => setMessage(e.target.value)} placeholder="How can we help you?" minLength={10} maxLength={2000} required />
                            </label>
                            <div className="small">{message.length}/2000 characters. Do not include passwords or sensitive information.</div>
                            <button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send message →'}</button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Contact;
