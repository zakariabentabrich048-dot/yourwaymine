import React, { useState } from 'react';
import { Field, PageHead, ErrorMessage } from '../components/UI';
import { localDate, offsetDate } from '../services/domain';

function OfferRide({ ride, onSave }) {
    const [from, setFrom] = useState(ride ? ride.from : '');
    const [to, setTo] = useState(ride ? ride.to : '');
    const [date, setDate] = useState(ride ? ride.date : offsetDate(1));
    const [time, setTime] = useState(ride ? ride.time : '08:00');
    const [capacity, setCapacity] = useState(ride ? ride.capacity : 3);
    const [notes, setNotes] = useState(ride ? ride.notes || '' : '');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        const input = {
            from: from.trim(), to: to.trim(), date: date,
            time: time, capacity: Number(capacity), notes: notes.trim()
        };
        try {
            await onSave(input, ride ? ride.id : undefined);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="soft">
            <div className="wrap narrow">
                <PageHead eyebrow="Driver space" title={ride ? 'Edit your ride' : 'Offer a ride'} description="Share your route and make your available seats useful." />
                <form className="surface stack" onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <Field label="Departure" name="from" required maxLength={100} value={from} onChange={e => setFrom(e.target.value)} placeholder="e.g. Salé" />
                        <Field label="Destination" name="to" required maxLength={100} value={to} onChange={e => setTo(e.target.value)} placeholder="e.g. OFPPT Rabat" />
                        <Field label="Departure date" name="date" type="date" required min={localDate()} value={date} onChange={e => setDate(e.target.value)} />
                        <Field label="Departure time" name="time" type="time" required value={time} onChange={e => setTime(e.target.value)} />
                        <Field label="Total passenger seats" name="capacity" type="number" required min={1} max={8} value={capacity} onChange={e => setCapacity(e.target.value)} />
                    </div>
                    <Field label="Pickup instructions / notes">
                        <textarea name="notes" rows={4} maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Where should passengers meet you?" />
                    </Field>
                    <ErrorMessage error={error} />
                    <button disabled={loading}>{ride ? 'Save changes' : 'Publish ride →'}</button>
                </form>
            </div>
        </section>
    );
}
export default OfferRide;
