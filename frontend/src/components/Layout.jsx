import React, { useState } from 'react';
import { Link, ButtonLink } from './UI.jsx';
import logo from '../assets/logo.png'
export function Logo() {
    return <Link to="/" className="logo">
            <img src={logo} alt="YourWayMine" className="logo-image"/>
        </Link>;
}
export function Header({ user, onLogout }) {
    const [open, setOpen] = useState(false);
    return <header>
        <nav className="wrap nav">
            <Logo />
            <button className="menu-toggle outline" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen(!open)}>☰</button>
            <div className={'navlinks ' + (open ? 'is-open' : '')} onClick={() => setOpen(false)}>
                <Link to="/search"><strong>Find a ride</strong></Link>
                <Link to="/how"><strong>How it works</strong></Link>
                <Link to="/about"><strong>About Us</strong></Link>
                <Link to="/contact"><strong>Contact us</strong></Link>
                <Link to="/faq"><strong>FAQs</strong></Link>
                {user?.role === 'MEMBER' && <Link to="/dashboard" className='dash'>My dashboard</Link>}
                {user?.role === 'ADMIN' && <Link to="/admin">Administration</Link>}
            </div>
            <div className="actions">{user ? <>
                <span className="nav-user">{user.name}</span>
                <button className="outline" onClick={onLogout}>Log out</button>
            </> : <ButtonLink to="/login" secondary>Log in</ButtonLink>}{user?.role !== 'ADMIN' && 
            <ButtonLink to="/register">register</ButtonLink>}</div>
        </nav>
    </header>;
}
export function Footer() {
    return <footer>
        <div className="wrap">
            <div className="footgrid">
                <div>
                    <Logo />
                    <p>Connecting people, one shared journey at a time.</p>
                </div>
                <div>
                    <strong>Explore</strong>
                    <Link to="/search">Find a ride</Link>
                    <Link to="/how">How it works</Link>
                    <Link to="/about">About us</Link>
                </div>
                <div>
                    <strong>Support</strong>
                    <Link to="/faq">FAQs</Link>
                    <Link to="/register">Join the community</Link>
                    <Link to="/offer">Offer a ride</Link>
                </div>
            </div>
            <div className="bottom">© {new Date().getFullYear()} YourWayMine </div>
        </div>
    </footer>;
}
export function DashboardNav() {
    return <nav className="tabs" aria-label="Member pages">{[['/dashboard', 'Overview'], ['/my-rides', 'My rides'], ['/reservations', 'My reservations'], ['/history', 'History'], ['/profile', 'Profile']].map(([to, label]) => <Link to={to} key={to}>{label}</Link>)}</nav>;
}
