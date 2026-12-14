// Read-only helpers used by React to display and filter PHP data.
// Actual creation, booking, cancellation and validation are performed by PHP.
export function localDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
}

export function offsetDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return localDate(date);
}

export function future(ride) {
    const departure = new Date(ride.date + 'T' + ride.time);
    return departure.getTime() > Date.now();
}

export function normalize(value) {
    if (value === null || value === undefined) return '';
    return String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();
}

export function remaining(db, ride) {
    // Prefer the count calculated by MySQL; other passengers' bookings may be private.
    if (ride.availableSeats !== undefined && ride.availableSeats !== null) {
        return ride.availableSeats;
    }
    let reserved = 0;
    for (const booking of db.reservations) {
        if (booking.rideId === ride.id && booking.status === 'CONFIRMED') {
            reserved += booking.seats;
        }
    }
    return ride.capacity - reserved;
}

export function isMember(user) {
    return Boolean(user && user.role === 'MEMBER' && user.status === 'ACTIVE');
}

export function userById(db, id) {
    return db.users.find(user => user.id === id);
}

export function school(db, id) {
    const establishment = db.establishments.find(item => item.id === id);
    return establishment ? establishment.name : 'Unknown establishment';
}

export function rating(db, driverId) {
    const reviews = db.reviews.filter(review => {
        if (review.moderated) return false;
        if (review.driverId === driverId) return true;
        const ride = db.rides.find(item => item.id === review.rideId);
        return ride && ride.driverId === driverId;
    });
    if (reviews.length === 0) return 'New driver';
    let total = 0;
    for (const review of reviews) total += review.score;
    const average = (total / reviews.length).toFixed(1);
    return average + ' (' + reviews.length + ')';
}

export function searchRides(db, user, query = {}) {
    if (user && user.status !== 'ACTIVE') return [];
    const from = normalize(query.from);
    const to = normalize(query.to);
    const seats = Number(query.seats || 1);

    const matches = db.rides.filter(ride => {
        const driver = userById(db, ride.driverId);
        if (ride.status !== 'OPEN' || !future(ride)) return false;
        if (!driver || driver.status !== 'ACTIVE') return false;
        if (remaining(db, ride) < seats) return false;
        if (!normalize(ride.from).includes(from)) return false;
        if (!normalize(ride.to).includes(to)) return false;
        if (query.date && ride.date !== query.date) return false;
        return true;
    });
    return matches.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
