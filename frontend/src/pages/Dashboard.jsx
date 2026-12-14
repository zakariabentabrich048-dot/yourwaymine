import React from 'react';
import { ButtonLink } from '../components/UI.jsx';
import { future, school } from '../services/domain.js';
import { Shell, Stat } from '../components/DashboardShell';
function Dashboard({ db, user }) {
    const rides = db.rides.filter(r => r.driverId === user.id), bookings = db.reservations.filter(b => b.userId === user.id);
    return <Shell title={'Hello, ' + user.name} description={school(db, user.establishmentId)} action={<ButtonLink to="/offer">+ Offer a ride</ButtonLink>}>
        <div className="grid">
            <Stat label="Upcoming rides offered" value={rides.filter(r => r.status === 'OPEN' && future(r)).length} />
            <Stat label="Active reservations" value={bookings.filter(b => b.status === 'CONFIRMED').length} />
            <Stat label="Completed journeys" value={bookings.filter(b => b.status === 'COMPLETED').length + rides.filter(r => r.status === 'COMPLETED').length} />
        </div>
        <div className="surface dashboard-cta">
            <h2>Ready for your next journey?</h2>
            <div className="actions">
                <ButtonLink to="/search">Find a ride</ButtonLink>
                <ButtonLink to="/reservations" secondary>My reservations</ButtonLink>
            </div>
        </div>
    </Shell>;
}
export default Dashboard;
