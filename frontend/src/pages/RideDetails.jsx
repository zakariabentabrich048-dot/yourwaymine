import React, { useState } from 'react';
import { ButtonLink, Field, PageHead, ErrorMessage, Empty, Status, Link } from '../components/UI.jsx';
import { future, remaining, rating, userById, school } from '../services/domain.js';
function RideDetails({ db, user, ride, onBook }) {
    const [seats, setSeats] = useState(1);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    if (!ride)
        return <section className="wrap">
            <Empty title="Ride not found">This ride may no longer exist.</Empty>
        </section>;
    const driver = userById(db, ride.driverId);
    const available = remaining(db, ride);
    const booked = user && db.reservations.some(b => b.userId === user.id && b.rideId === ride.id && b.status === 'CONFIRMED');
    const allowed = ride.status === 'OPEN' && future(ride) && available > 0 && driver && driver.status === 'ACTIVE';
    const reviews = db.reviews.filter(v => !v.moderated && (v.driverId === ride.driverId || db.rides.some(r => r.driverId === ride.driverId && r.id === v.rideId)));

    async function handleBook(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await onBook(ride.id, seats);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function bookingForm() {
        if (!allowed) return <p>This ride is not available for new reservations.</p>;
        if (!user) return <ButtonLink to={'/login?next=' + encodeURIComponent('/ride/' + ride.id)}>Log in to reserve</ButtonLink>;
        if (booked) {
            return <><p>You already reserved this ride.</p><ButtonLink to="/reservations">My reservations</ButtonLink></>;
        }
        if (user.role !== 'MEMBER' || user.id === ride.driverId || user.establishmentId !== ride.establishmentId) {
            return <p>Only eligible members from the same establishment can reserve another driver's ride.</p>;
        }
        const options = [];
        for (let i = 1; i <= available; i++) options.push(i);
        return (
            <form className="stack" onSubmit={handleBook}>
                <Field label="Number of seats">
                    <select value={seats} onChange={e => setSeats(Number(e.target.value))}>
                        {options.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </Field>
                <ErrorMessage error={error} />
                <button disabled={loading}>Confirm reservation</button>
            </form>
        );
    }

    return <section className="soft">
        <div className="wrap">
            <Link to="/search" className="text-link">← Back to search</Link>
            <PageHead eyebrow="Ride details" title={ride.from + ' → ' + ride.to} description={ride.date + ' · ' + ride.time} />
            <div className="detail-grid">
                <div className="stack">
                    <article className="surface">
                        <div className="ride-top">
                            <div className="avatar big">{driver?.name[0]}</div>
                            <div>
                                <h3>{driver?.name}</h3>
                                <div className="small">★ {rating(db, ride.driverId)} · {school(db, ride.establishmentId)}</div>
                            </div>
                            <Status status={ride.status} />
                        </div>
                        <div className="route">
                            <div>
                                <strong>{ride.from}</strong>
                                <div className="small">Departure · {ride.time}</div>
                            </div>
                            <div>
                                <strong>{ride.to}</strong>
                                <div className="small">Destination</div>
                            </div>
                        </div>
                        <h3>Ride information</h3>
                        <p>{ride.notes || 'No additional information provided.'}</p>
                    </article>
                    <article className="surface">
                        <h3>Driver reviews</h3>
                        {reviews.length ? reviews.map(v => <div className="benefit" key={v.id}>
                            <strong>{'★'.repeat(v.score)} · {userById(db, v.userId)?.name || 'Member'}</strong>
                            <p>{v.comment || 'No comment'}</p>
                            <span className="small">{v.date}</span>
                        </div>) : <p>No reviews yet.</p>}
                    </article>
                </div>
                <aside className="surface booking">
                    <h3>Reserve your seat</h3>
                    <div className="metric">
                        {Math.max(0, available)}

                        <span>seats available</span>
                    </div>
                    {bookingForm()}
                    <p className="small">No online payment in this prototype.</p>
                </aside>
            </div>
        </div>
    </section>;
}
export default RideDetails;
