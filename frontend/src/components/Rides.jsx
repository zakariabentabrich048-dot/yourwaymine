import React, { useState } from 'react';
import { Field, ButtonLink, Empty } from './UI.jsx';
import { remaining, rating, userById, school, localDate } from '../services/domain.js';
export function SearchForm({ initial = {}, onSearch }) {
    const [from, setFrom] = useState(initial.from || '');
    const [to, setTo] = useState(initial.to || '');
    const [date, setDate] = useState(initial.date || '');
    const [seats, setSeats] = useState(initial.seats || '1');

    function handleSubmit(e) {
        e.preventDefault();
        onSearch({ from: from, to: to, date: date, seats: seats });
    }

    return (
        <form className="search" onSubmit={handleSubmit}>
            <Field label="Leaving from" name="from" value={from} onChange={e => setFrom(e.target.value)} placeholder="e.g. Salé" />
            <Field label="Going to" name="to" value={to} onChange={e => setTo(e.target.value)} placeholder="e.g. OFPPT Rabat" />
            <Field label="Travel date" name="date" type="date" min={localDate()} value={date} onChange={e => setDate(e.target.value)} />
            <Field label="Seats">
                <select name="seats" value={seats} onChange={e => setSeats(e.target.value)}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
            </Field>
            <button>Search rides →</button>
        </form>
    );
}

export function RideCard({ db, ride }) {
    const driver = userById(db, ride.driverId);
    return <article className="ride">
        <div className="ride-top">
            <div className="avatar">{driver?.name?.[0] ?? '?'}</div>
            <div>
                <strong>{driver?.name ?? 'Driver'}</strong>
                <div className="small">★ {rating(db, ride.driverId)}</div>
            </div>
            <span className="seat">{remaining(db, ride)} seats left</span>
        </div>
        <p className="small institution">{school(db, ride.establishmentId)}</p>
        <div className="route">
            <div>
                <strong>{ride.time} · {ride.from}</strong>
                <div className="small">Departure · {ride.date}</div>
            </div>
            <div>
                <strong>{ride.to}</strong>
                <div className="small">Destination</div>
            </div>
        </div>
        <ButtonLink to={'/ride/' + ride.id}>View ride →</ButtonLink>
    </article>;
}
// Example of a class component using this.props, as in the React TP.
export class RideGrid extends React.Component {
    render() {
        const db = this.props.db;
        const rides = this.props.rides;
        if (rides.length === 0) {
            return <Empty title="No matching rides">Try a different departure, destination or date.</Empty>;
        }
        return (<div className="grid">
            {rides.map(ride => <RideCard key={ride.id} db={db} ride={ride} />)}
        </div>);
    }
}
