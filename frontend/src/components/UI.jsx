import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
export function Link({ to, children, className = '', ...rest }) {
    return <RouterLink to={to} className={className} {...rest}>{children}</RouterLink>;
}
export function ButtonLink({ to, children, secondary = false }) {
    return <Link to={to} className={'btn' + (secondary ? ' outline' : '')}>{children}</Link>;
}
export function Field({ label, children, ...props }) {
    return <label className="field">
        <span>{label}</span>
        {children || <input {...props} />}
    </label>;
}
export function PageHead({ eyebrow, title, description, action }) {
    return <div className="sectionhead">
        <div>
            <div className="eyebrow">{eyebrow}</div>
            <h1 className="page-title">{title}</h1>
            {description && <p>{description}</p>}
        </div>
        {action}
    </div>;
}
export function Empty({ title = 'Nothing here yet', children }) {
    return <div className="empty">
        <span className="empty-icon">↝</span>
        <h3>{title}</h3>
        <p>{children}</p>
    </div>;
}
export function ErrorMessage({ error }) {
    return error ? <p className="error" role="alert">{error}</p> : null;
}
export function Status({ status }) {
    return <span className={'status ' + status.toLowerCase()}>{status.toLowerCase().replaceAll('_', ' ')}</span>;
}
