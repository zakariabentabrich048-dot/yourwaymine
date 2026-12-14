import React from 'react';
const questions = [['Who can use YourWayMine?', 'Students and employees of participating establishments.'], ['Can I be a driver and a passenger?', 'Yes. Use the same member account to offer rides and reserve seats.'], ['How do I cancel a reservation?', 'Open My reservations and cancel your confirmed booking before departure.'], ['When can I leave a review?', 'After a completed trip in which you had a completed reservation.']];
function FAQ() {
    return <section className="soft">
        <div className="wrap">
            <div className="center">
                <div className="eyebrow">Need to know</div>
                <h2>Frequently asked questions</h2>
            </div>
            {questions.map(([q, a]) => <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
            </details>)}
        </div>
    </section>;
}
export default FAQ;
