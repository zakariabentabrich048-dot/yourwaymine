import React from 'react';
import HeroCarousel from '../components/HeroCarousel.jsx';
import { ButtonLink } from '../components/UI.jsx';
import { SearchForm, RideGrid } from '../components/Rides.jsx';
import { searchRides } from '../services/domain.js';
import How from './How';
import About from './About';
import FAQ from './FAQ';
import { useNavigate } from 'react-router-dom';
function Home({ db, user }) {

    const navigate = useNavigate();

    return (
        <>
            <section className="hero hero-with-carousel">

                <HeroCarousel>

                    <div className="eyebrow">
                        Your everyday commute, reimagined
                    </div>

                    <h1 className='colorOne'>
                        Different people.
                        <br />
                        <span className='colorTwo'>Same direction.</span>
                    </h1>

                    <p>
                        Share your daily journey with students and
                        colleagues from your establishment.
                        Save on travel, meet new people and make
                        every mile count.
                    </p>

                    <div className="actions">

                        <ButtonLink to="/search">
                            Find my ride
                        </ButtonLink>

                        <ButtonLink to="/offer" secondary>
                            Offer a ride
                        </ButtonLink>

                    </div>

                </HeroCarousel>

                <div className="wrap">
                    <SearchForm
                        onSearch={q =>
                            navigate(
                                '/search?' +
                                new URLSearchParams(q).toString()
                            )
                        }
                    />
                </div>

            </section>

            <section>

                <div className="wrap">

                    <div className="sectionhead">

                        <div>
                            <div className="eyebrow">
                                Find your match
                            </div>

                            <h2>Available rides</h2>

                            <p>
                                Discover available journeys
                                from all establishments.
                            </p>
                        </div>

                        <ButtonLink to="/search" secondary>
                            View all rides
                        </ButtonLink>

                    </div>

                    <RideGrid
                        db={db}
                        rides={searchRides(db, user)}
                    />

                </div>

            </section>

            <How />

            <About />

            <FAQ />

            <section>

                <div className="wrap">

                    <div className="cta">

                        <div>
                            <h2>
                                Your way. My way. Our journey.
                            </h2>

                            <p>
                                Make your next commute a shared one.
                            </p>
                        </div>

                        <ButtonLink
                            to={
                                user
                                    ? user.role === 'ADMIN'
                                        ? '/admin'
                                        : '/dashboard'
                                    : '/register'
                            }
                        >
                            Get started →
                        </ButtonLink>

                    </div>

                </div>

            </section>
        </>
    );
}

export default Home;