import React from 'react';
import { ButtonLink, PageHead } from '../components/UI.jsx';
import { SearchForm, RideGrid } from '../components/Rides.jsx';
import { searchRides } from '../services/domain.js';
import { useNavigate } from 'react-router-dom';
function Search({ db, user, query }) {
    const navigate = useNavigate();
    const rides = searchRides(db, user, query);
    return <section className="soft">
        <div className="wrap">
            <PageHead eyebrow="Ride finder" title="Find your next ride" description="Search by location, date and available seats." />
            <SearchForm key={JSON.stringify(query)} initial={query} onSearch={q => navigate('/search?' + new URLSearchParams(q).toString())} />
            <div className="sectionhead results-head">
                <strong>{rides.length} matching rides</strong>
                <ButtonLink to="/search" secondary>Clear filters</ButtonLink>
            </div>
            <RideGrid db={db} rides={rides} />
        </div>
    </section>;
}
export default Search;
