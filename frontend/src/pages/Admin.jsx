import React, { useState } from 'react';
import { PageHead, Status, Field, ErrorMessage } from '../components/UI.jsx';
import { school, userById } from '../services/domain.js';
export default function Admin({ db, onUserStatus, onEstablishment, onRemoveReview, onRideStatus }) {
    const [tab, setTab] = useState('Users'), [error, setError] = useState('');
    async function act(fn) {
        try {
            setError('');
            await fn();
        }
        catch (e) {
            setError(e.message);
        }
    }
    return <section className="soft">
        <div className="wrap">
            <PageHead eyebrow="Administration" title="Admin dashboard" description="Manage the platform and its community." />
            <div className="grid four">{[['Users', db.users.length], ['Establishments', db.establishments.length], ['Rides', db.rides.length], ['Reservations', db.reservations.length]].map(([label, v]) => <div className="surface" key={label}>
                <span className="small">{label}</span>
                <div className="metric">{v}</div>
            </div>)}</div>
            <div className="tabs" role="group" aria-label="Administration sections">{['Users', 'Establishments', 'Rides', 'Reservations', 'Reviews'].map(s => <button key={s} className={tab === s ? '' : 'outline'} onClick={() => setTab(s)}>{s}</button>)}</div>
            <ErrorMessage error={error} />
            <div className="surface table-scroll">
                <h3>{tab}</h3>
                {tab === 'Users' && <table>
                    <thead>
                        <tr>
                            <th>Name / email</th>
                            <th>Establishment</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>{db.users.map(u => <tr key={u.id}>
                        <td>
                            {u.name}
                            <div className="small">{u.email}</div>
                        </td>
                        <td>{u.establishmentId ? school(db, u.establishmentId) : '—'}</td>
                        <td>{u.role}</td>
                        <td>
                            <Status status={u.status} />
                        </td>
                        <td>{u.role !== 'ADMIN' && <button className="outline" onClick={() => act(() => onUserStatus(u.id, u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'))}>{u.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}</button>}</td>
                    </tr>)}</tbody>
                </table>}
                {tab === 'Establishments' && <>
                    <form className="form-grid admin-form" onSubmit={e => {
                        e.preventDefault();
                        const form = e.currentTarget;
                        const f = Object.fromEntries(new FormData(form));
                        act(async () => {
                            await onEstablishment(f);
                            form.reset();
                        });
                    }}>
                        <Field label="Name" name="name" required maxLength={120} />
                        <Field label="Address" name="address" required maxLength={180} />
                        <button>Add establishment</button>
                    </form>
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Address</th>
                                <th>Members</th>
                            </tr>
                        </thead>
                        <tbody>{db.establishments.map(s => <tr key={s.id}>
                            <td>{s.name}</td>
                            <td>{s.address}</td>
                            <td>{db.users.filter(u => u.establishmentId === s.id).length}</td>
                        </tr>)}</tbody>
                    </table>
                </>}
                {tab === 'Rides' && <table>
                    <thead>
                        <tr>
                            <th>Route</th>
                            <th>Driver</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>{db.rides.map(r => <tr key={r.id}>
                        <td>{r.from} → {r.to}</td>
                        <td>{userById(db, r.driverId)?.name}</td>
                        <td>{r.date}</td>
                        <td>
                            <Status status={r.status} />
                        </td>
                        <td>{r.status === 'OPEN' && <button className="danger-button" onClick={() => window.confirm('Cancel ride and active reservations?') && act(() => onRideStatus(r.id, 'CANCELLED', true))}>Cancel ride</button>}</td>
                    </tr>)}</tbody>
                </table>}
                {tab === 'Reservations' && <table>
                    <thead>
                        <tr>
                            <th>Passenger</th>
                            <th>Ride</th>
                            <th>Seats</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>{db.reservations.map(b => <tr key={b.id}>
                        <td>{userById(db, b.userId)?.name}</td>
                        <td>{db.rides.find(r => r.id === b.rideId)?.from} → {db.rides.find(r => r.id === b.rideId)?.to}</td>
                        <td>{b.seats}</td>
                        <td>
                            <Status status={b.status} />
                        </td>
                    </tr>)}</tbody>
                </table>}
                {tab === 'Reviews' && <>{db.reviews.length ? <table>
                    <thead>
                        <tr>
                            <th>Author</th>
                            <th>Rating</th>
                            <th>Comment</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>{db.reviews.map(v => <tr key={v.id}>
                        <td>{userById(db, v.userId)?.name}</td>
                        <td>{v.score}/5</td>
                        <td>{v.comment}</td>
                        <td>
                            <button className="danger-button" onClick={() => window.confirm('Remove this review?') && act(() => onRemoveReview(v.id))}>Remove</button>
                        </td>
                    </tr>)}</tbody>
                </table> : <p>No reviews submitted yet.</p>}</>}
            </div>
        </div>
    </section>;
}
