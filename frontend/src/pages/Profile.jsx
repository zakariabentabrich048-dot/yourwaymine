import React, { useState } from 'react';
import { Field, ErrorMessage } from '../components/UI.jsx';
import { school } from '../services/domain.js';
import { Shell } from '../components/DashboardShell';
function Profile({ db, user, onProfile }) {
    const [error, setError] = useState('');
    return <Shell title="My profile" description="Manage your member information.">
        <form className="surface stack narrow" onSubmit={async (e) => {
            e.preventDefault();
            try {
                setError('');
                await onProfile(Object.fromEntries(new FormData(e.currentTarget)));
            }
            catch (e) {
                setError(e.message);
            }
        }}>
            <Field label="Full name" name="name" required maxLength={80} defaultValue={user.name} />
            <Field label="Email" value={user.email} readOnly />
            <Field label="Establishment" value={school(db, user.establishmentId)} readOnly />
            <Field label="Phone (optional)" name="phone" type="tel" defaultValue={user.phone || ''} maxLength={25} />
            <ErrorMessage error={error} />
            <button>Save profile</button>
        </form>
    </Shell>;
}
export default Profile;
