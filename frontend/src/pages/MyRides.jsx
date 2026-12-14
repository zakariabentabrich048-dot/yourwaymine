import React, { useState } from 'react';
import { ButtonLink, Empty, Status, ErrorMessage } from '../components/UI.jsx';
import { future, remaining, userById } from '../services/domain.js';
import { Shell } from '../components/DashboardShell';
function MyRides({ db, user, onStatus }) {
    const [error, setError] = useState('');
    const rides = db.rides.filter(r => r.driverId === user.id);
    async function change(r, status) {
        if (status === 'CANCELLED' && !window.confirm('Cancel this ride and all its active reservations?'))
            return;
        try {
            setError('');
            await onStatus(r.id, status);
        }
        catch (e) {
            setError(e.message);
        }
    }
    return <Shell title="My rides" description="Manage the rides you have published." action={<ButtonLink to="/offer">+ Offer a ride</ButtonLink>}>
        <ErrorMessage error={error} />
        {rides.length ? <div className="stack">{rides.map(r => <article key={r.id} className="surface list-card">
            <div>
                <Status status={r.status} />
                <h3>{r.from} → {r.to}</h3>
                <p>{r.date} · {r.time} · {remaining(db, r)} / {r.capacity} unreserved seats</p>
                <div className="small">{db.reservations.filter(b => b.rideId === r.id && b.status === 'CONFIRMED').map(b => `${userById(db, b.userId)?.name}: ${b.seats} seat(s)`).join(' · ') || 'No active reservations'}</div>
            </div>
            <div className="actions">{r.status === 'OPEN' && (future(r) ? <>
                <ButtonLink to={'/edit/' + r.id} secondary>Edit</ButtonLink>
                <button className="danger-button" onClick={() => change(r, 'CANCELLED')}>Cancel ride</button>
            </> : <button onClick={() => change(r, 'COMPLETED')}>Mark completed</button>)}</div>
        </article>)}</div> : <Empty title="No rides published">Offer your first ride to get started.</Empty>}
    </Shell>;
}
export default MyRides;
