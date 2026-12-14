import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from './fixtures.js';
import { remaining, searchRides, rating, normalize, isMember } from '../src/services/domain.js';

test('runtime search handles accents, dates, capacity across establishments', () => {
    const db = seed();
    const user = db.users[0];
    assert.equal(normalize(' Salé '), 'sale');
    assert.deepEqual(searchRides(db, user, {from:'sale'}).map(r=>r.id), ['r1']);
    assert.equal(searchRides(db, user, {seats:4}).length, 0);
    assert.equal(searchRides(db, {...user,establishmentId:'e2'}).length, 3);
    assert.equal(searchRides(db, {...user,status:'SUSPENDED'}).length, 0);
    assert.equal(isMember(null), false);
});

test('runtime display respects server seat counts and moderated reviews', () => {
    const db = seed();
    const ride = {...db.rides[0],availableSeats:1};
    assert.equal(remaining(db,ride),1);
    db.reviews = [{driverId:ride.driverId,score:5,moderated:false},{driverId:ride.driverId,score:1,moderated:true}];
    assert.equal(rating(db,ride.driverId),'5.0 (1)');
});

 test('public listing includes rides from different establishments for guests and members', () => {
    const db = seed();
    db.users[3].establishmentId = 'e2';
    db.rides[2].establishmentId = 'e2';
    const expected = ['r1', 'r2', 'r3'];
    for (const user of [null, db.users[0], db.users[3], db.users[4]]) {
        assert.deepEqual(searchRides(db, user).map(r => r.id), expected);
    }
    db.rides[2].availableSeats = 0;
    assert.deepEqual(searchRides(db, null).map(r => r.id), ['r1', 'r2']);
});
