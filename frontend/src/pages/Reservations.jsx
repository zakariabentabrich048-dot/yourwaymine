import React, { useState } from 'react';
import { ButtonLink, Empty, Status, ErrorMessage } from '../components/UI.jsx';
import { future } from '../services/domain.js';
import { Shell } from '../components/DashboardShell';
function Reservations({ db, user, onCancel }) {
    const [error, setError] = useState('');
    const bookings = db.reservations.filter(b => b.userId === user.id && b.status !== 'COMPLETED');
    return <Shell title="My reservations" description="View and manage your booked rides." action={<ButtonLink to="/search">Find a ride</ButtonLink>}>
        <ErrorMessage error={error} />
        {bookings.length ? <div className="stack">{bookings.map(b => {
            const r = db.rides.find(x => x.id === b.rideId);
            return <article className="surface list-card" key={b.id}>
                <div>
                    <Status status={b.status} />
                    <h3>{r?.from} → {r?.to}</h3>
                    <p>{r?.date} · {r?.time} · {b.seats} seat(s)</p>
                </div>
                <div className="actions">
                    <ButtonLink to={'/ride/' + b.rideId} secondary>Details</ButtonLink>
                    {b.status === 'CONFIRMED' && r && future(r) && <button className="danger-button" onClick={async () => {
                        if (window.confirm('Cancel this reservation?'))
                            try {
                                setError('');
                                await onCancel(b.id);
                            }
                            catch (e) {
                                setError(e.message);
                            }
                    }}>Cancel reservation</button>}
                </div>
            </article>;
        })}</div> : <Empty title="No reservations yet">Find a ride and reserve your seat.</Empty>}
    </Shell>;
}
export default Reservations;
