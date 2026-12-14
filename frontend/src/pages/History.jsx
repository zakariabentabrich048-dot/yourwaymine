import React, { useState } from 'react';
import { Empty, Status, Field, ErrorMessage } from '../components/UI.jsx';
import { userById } from '../services/domain.js';
import { Shell } from '../components/DashboardShell';
function ReviewForm({ booking, onReview }) {
    const [error, setError] = useState('');
    return <form className="review-form stack" onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        try {
            setError('');
            await onReview(booking.id, Number(f.get('score')), f.get('comment'));
        }
        catch (e) {
            setError(e.message);
        }
    }}>
        <Field label="Rating">
            <select name="score" defaultValue="5">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} / 5</option>)}</select>
        </Field>
        <Field label="Comment">
            <textarea name="comment" rows={2} maxLength={500} placeholder="How was your journey?" />
        </Field>
        <ErrorMessage error={error} />
        <button>Publish review</button>
    </form>;
}
function History({ db, user, onReview }) {
    const bookings = db.reservations.filter(b => b.userId === user.id && ['COMPLETED', 'CANCELLED'].includes(b.status)), rides = db.rides.filter(r => r.driverId === user.id && r.status !== 'OPEN');
    return <Shell title="Journey history" description="Review your past trips and rate your drivers.">
        <h2>As a passenger</h2>
        <div className="stack">{bookings.length ? bookings.map(b => {
            const r = db.rides.find(r => r.id === b.rideId), v = db.reviews.find(v => v.reservationId === b.id);
            return <article key={b.id} className="surface">
                <Status status={b.status} />
                <h3>{r?.from} → {r?.to}</h3>
                <p>{r?.date} · Driver: {userById(db, r?.driverId)?.name}</p>
                {v ? <div className="info">Your review: {'★'.repeat(v.score)} · {v.comment}</div> : b.status === 'COMPLETED' && <ReviewForm booking={b} onReview={onReview} />}
            </article>;
        }) : <Empty>No past passenger journeys.</Empty>}</div>
        <h2 className="spaced">As a driver</h2>
        {rides.length ? <div className="stack">{rides.map(r => <article className="surface" key={r.id}>
            <Status status={r.status} />
            <h3>{r.from} → {r.to}</h3>
            <p>{r.date} · {r.time}</p>
        </article>)}</div> : <Empty>No past driver journeys.</Empty>}
    </Shell>;
}
export default History;
