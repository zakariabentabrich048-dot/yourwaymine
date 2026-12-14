import React from 'react';
import { DashboardNav } from '../components/Layout.jsx';
import { PageHead } from '../components/UI.jsx';
function Shell({ title, description, children, action }) {
    return <section className="soft">
        <div className="wrap">
            <PageHead eyebrow="Member space" title={title} description={description} action={action} />
            <DashboardNav />
            {children}
        </div>
    </section>;
}
function Stat({ label, value }) {
    return <div className="surface">
        <span className="small">{label}</span>
        <div className="metric">{value}</div>
    </div>;
}
export { Shell, Stat };
