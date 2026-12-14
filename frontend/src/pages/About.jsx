import React from 'react';
import { ButtonLink } from '../components/UI.jsx';
const benefits = [['Spend less on commuting', 'Share daily journeys and reduce unnecessary travel costs.'], ['Connect with your community', 'Find students and colleagues from the same establishment.'], ['Make informed choices', 'Read driver reviews and check trip details before booking.'], ['Reduce unnecessary journeys', 'Make better use of available seats.']];
function About() {
    return <section>
        <div className="wrap split">
            <div className="panel">
                <div className="eyebrow">A more connected commute</div>
                <h2>One car.<br />More possibilities.</h2>
                <p>Turn empty seats into shared opportunities. Your everyday journey can make a difference.</p>
                <ButtonLink to="/offer">Become a driver →</ButtonLink>
            </div>
            <div>
                <div className="eyebrow">Why YourWayMine?</div>
                <h2>Good for you.<br />Better together.</h2>
                {benefits.map(([h, d]) => <div className="benefit" key={h}>
                    <strong>{h}</strong>
                    <span className="small">{d}</span>
                </div>)}
            </div>
        </div>
    </section>;
}
export default About;
