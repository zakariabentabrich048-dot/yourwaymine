import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { Header, Footer } from './components/Layout';
import { ButtonLink, Empty } from './components/UI';
import Home from './pages/Home';
import How from './pages/How';
import About from './pages/About';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import RideDetails from './pages/RideDetails';
import OfferRide from './pages/OfferRide';
import Dashboard from './pages/Dashboard';
import MyRides from './pages/MyRides';
import Reservations from './pages/Reservations';
import History from './pages/History';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import { api } from './services/api';
import { userById, isMember } from './services/domain';

// This component reads the ride ID from the URL, just like useParams in the TP.
function RidePage({ db, user, onBook }) {
    const { id } = useParams();
    const ride = db.rides.find(r => r.id === id);
    return <RideDetails key={id} db={db} user={user} ride={ride} onBook={onBook} />;
}

function EditPage({ db, user, onSave }) {
    const { id } = useParams();
    const ride = db.rides.find(r => r.id === id && r.driverId === user.id);
    if (!ride) {
        return <section className="wrap"><Empty title="Ride not found" /></section>;
    }
    return <OfferRide key={id} ride={ride} onSave={onSave} />;
}

function SearchPage({ db, user }) {
    const [searchParams] = useSearchParams();
    const query = {
        from: searchParams.get('from') || '',
        to: searchParams.get('to') || '',
        date: searchParams.get('date') || '',
        seats: searchParams.get('seats') || '1'
    };
    return <Search db={db} user={user} query={query} />;
}

// React hides protected screens; PHP independently checks permissions.
function MemberPage({ user, children }) {
    const location = useLocation();
    if (isMember(user)) {
        return children;
    }
    const next = encodeURIComponent(location.pathname + location.search);
    return (
        <section className="wrap">
            <Empty title="Member access required">Sign in with an active member account to continue.</Empty>
            <div className="center"><ButtonLink to={'/login?next=' + next}>Log in</ButtonLink></div>
        </section>
    );
}

function AdminPage({ user, children }) {
    if (user && user.role === 'ADMIN') {
        return children;
    }
    return (
        <section className="wrap">
            <Empty title="Administrator access required">Sign in with an administrator account.</Empty>
            <div className="center"><ButtonLink to="/login?next=%2Fadmin">Log in</ButtonLink></div>
        </section>
    );
}

function NotFound() {
    return (
        <section className="wrap">
            <Empty title="Page not found">Return to the homepage.</Empty>
            <div className="center"><ButtonLink to="/">Go home</ButtonLink></div>
        </section>
    );
}

function App() {
    const [db, setDb] = useState({ users: [], establishments: [], rides: [], reservations: [], reviews: [] });
    const [userId, setUserId] = useState(null);
    const [notice, setNotice] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const user = userById(db, userId);
    const active = user && user.status === 'ACTIVE' ? user : null;

    // Load the current PHP session and database snapshot when App mounts.
    useEffect(() => {
        let mounted = true;
        api.state()
            .then(data => {
                if (mounted) {
                    setDb(data.db);
                    setUserId(data.userId);
                }
            })
            .catch(err => {
                if (mounted) setError(err.message);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        const page = location.pathname === '/' ? 'Share the journey' : location.pathname.split('/')[1].replaceAll('-', ' ');
        document.title = page + ' | YourWayMine';
        window.scrollTo(0, 0);
    }, [location.pathname, location.search]);

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(''), 4500);
        return () => clearTimeout(timer);
    }, [notice]);

    // Every successful write returns the new state from PHP, not localStorage.
    function updateState(data, message) {
        setDb(data.db);
        setUserId(data.userId);
        setNotice(message);
    }

    function destination(next) {
        if (typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\')) {
            return next;
        }
        return '/dashboard';
    }

    async function handleLogin(input, next) {
        const data = await api.login(input);
        updateState(data, 'Signed in.');
        const account = userById(data.db, data.userId);
        if (account && account.role === 'ADMIN') {
            navigate('/admin');
        } else {
            navigate(destination(next));
        }
    }

    async function handleRegister(input, next) {
        const data = await api.register(input);
        updateState(data, 'Account created.');
        navigate(destination(next));
    }

    async function handleLogout() {
        try {
            const data = await api.logout();
            updateState(data, 'Signed out.');
            navigate('/');
        } catch (err) {
            setNotice(err.message);
        }
    }

    async function handleSaveRide(input, id) {
        let data;
        if (id) {
            data = await api.edit(id, input);
            updateState(data, 'Ride updated.');
        } else {
            data = await api.offer(input);
            updateState(data, 'Ride published.');
        }
        navigate('/my-rides');
    }

    async function handleBook(id, seats) {
        const data = await api.reserve({ rideId: id, seats: seats });
        updateState(data, 'Reservation confirmed.');
        navigate('/reservations');
    }

    async function handleCancel(id) {
        const data = await api.cancel(id);
        updateState(data, 'Reservation cancelled. Seats restored.');
    }

    async function handleRideStatus(id, status) {
        const data = await api.status(id, status);
        updateState(data, 'Ride status updated.');
    }

    async function handleReview(id, score, comment) {
        const data = await api.review({ reservationId: id, score: score, comment: comment });
        updateState(data, 'Review published.');
    }

    async function handleProfile(input) {
        const data = await api.profile(input);
        updateState(data, 'Profile updated.');
    }

    async function handleUserStatus(id, status) {
        const data = await api.userStatus(id, status);
        updateState(data, 'Account status updated.');
    }

    async function handleEstablishment(input) {
        const data = await api.establishment(input);
        updateState(data, 'Establishment added.');
    }

    async function handleRemoveReview(id) {
        const data = await api.removeReview(id);
        updateState(data, 'Review removed.');
    }

    if (loading) {
        return <main className="wrap"><h2>Connecting to YourWayMine…</h2></main>;
    }
    if (error) {
        return (
            <main className="wrap">
                <h2>Cannot connect to the API</h2>
                <p>{error}</p>
                <p>Start PHP on localhost:8000 and check the MySQL configuration.</p>
                <button onClick={() => window.location.reload()}>Retry</button>
            </main>
        );
    }

    return (
        <>
            <a href="#main-content" className="skip-link" onClick={e => {
                e.preventDefault();
                document.getElementById('main-content').focus();
            }}>Skip to content</a>
            <Header user={active} onLogout={handleLogout} />
            {user && !active && <div className="error wrap">This account has been suspended.</div>}
            {notice && <div role="status" className="toast">{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}>×</button></div>}
            <main id="main-content" tabIndex={-1}>
                <Routes>
                    <Route path="/" element={<Home db={db} user={active} />} />
                    <Route path="/search" element={<SearchPage db={db} user={active} />} />
                    <Route path="/how" element={<How />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/login" element={<Login onLogin={handleLogin} />} />
                    <Route path="/register" element={<Register db={db} onRegister={handleRegister} />} />
                    <Route path="/ride/:id" element={<RidePage db={db} user={active} onBook={handleBook} />} />
                    <Route path="/offer" element={<MemberPage user={active}><OfferRide onSave={handleSaveRide} /></MemberPage>} />
                    <Route path="/edit/:id" element={<MemberPage user={active}><EditPage db={db} user={active} onSave={handleSaveRide} /></MemberPage>} />
                    <Route path="/dashboard" element={<MemberPage user={active}><Dashboard db={db} user={active} /></MemberPage>} />
                    <Route path="/my-rides" element={<MemberPage user={active}><MyRides db={db} user={active} onStatus={handleRideStatus} /></MemberPage>} />
                    <Route path="/reservations" element={<MemberPage user={active}><Reservations db={db} user={active} onCancel={handleCancel} /></MemberPage>} />
                    <Route path="/history" element={<MemberPage user={active}><History db={db} user={active} onReview={handleReview} /></MemberPage>} />
                    <Route path="/profile" element={<MemberPage user={active}><Profile db={db} user={active} onProfile={handleProfile} /></MemberPage>} />
                    <Route path="/admin" element={<AdminPage user={active}><Admin db={db} onUserStatus={handleUserStatus} onEstablishment={handleEstablishment} 
                    onRemoveReview={handleRemoveReview} onRideStatus={handleRideStatus} 
                    /></AdminPage>} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>
            <Footer />
        </>
    );
}

export default App;
