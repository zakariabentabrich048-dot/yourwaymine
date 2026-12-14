import React from 'react';
const steps = [['Join your community', 'Create an account and select your school, university or workplace.'], ['Find or offer a ride', 'Search by route and date or publish your own journey with available seats.'], ['Travel together', 'Reserve a seat, meet your carpool partner and share your experience afterwards.']];
function How() {
    return <section className="soft">
        <div className="wrap">
            <div className="center">
                <div className="eyebrow">Simple by design</div>
                <h2>Three steps to your next ride</h2>
            </div>
            <div className="grid">{steps.map(([h, d], i) => <article className="step" key={h}>
                <div className="num">0{i + 1}</div>
                <h3>{h}</h3>
                <p>{d}</p>
            </article>)}</div>
        </div>
    </section>;
}
export default How;
