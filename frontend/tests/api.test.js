import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../src/services/api.js';

test('API endpoints, methods, JSON payloads, cookies and CSRF rotation', async () => {
    const calls = [];
    let token = 'initial-test-token';
    const previousFetch = globalThis.fetch;
    globalThis.fetch = async (url, options) => {
        calls.push({ url, options });
        if (url.endsWith('/login')) token = 'rotated-test-token';
        return new Response(JSON.stringify({ db: {}, userId: '1', csrfToken: token }));
    };
    try {
        await Promise.all([api.state(), api.state()]);
        assert.equal(calls.length, 1);
        const cases = [
            ['POST', '/login', { email: 'member@example.test', password: 'test-password' }, () => api.login({email:'member@example.test',password:'test-password'})],
            ['POST', '/register', {name:'Member',establishmentId:'1',email:'member@example.test',password:'test-password'}, () => api.register({name:'Member',establishmentId:'1',email:'member@example.test',password:'test-password'})],
            ['POST', '/logout', undefined, () => api.logout()],
            ['POST', '/trajets', { from:'Rabat',to:'Salé',capacity:2 }, () => api.offer({from:'Rabat',to:'Salé',capacity:2})],
            ['PUT', '/trajets/1', {capacity:3}, () => api.edit('1',{capacity:3})],
            ['POST', '/trajets/1/annuler', undefined, () => api.status('1','CANCELLED')],
            ['POST', '/trajets/1/terminer', undefined, () => api.status('1','COMPLETED')],
            ['POST', '/reservations', {rideId:'1',seats:2}, () => api.reserve({rideId:'1',seats:2})],
            ['POST', '/reservations/2/annuler', undefined, () => api.cancel('2')],
            ['POST', '/avis', {reservationId:'2',score:5,comment:'Great'}, () => api.review({reservationId:'2',score:5,comment:'Great'})],
            ['PUT', '/profile', {name:'Member',phone:''}, () => api.profile({name:'Member',phone:''})],
            ['PUT', '/admin/utilisateurs/1/statut', {status:'SUSPENDED'}, () => api.userStatus('1','SUSPENDED')],
            ['POST', '/admin/etablissements', {name:'School',address:'Rabat'}, () => api.establishment({name:'School',address:'Rabat'})],
            ['DELETE', '/admin/avis/2', undefined, () => api.removeReview('2')]
        ];
        for (const [method, endpoint, body, invoke] of cases) {
            await invoke();
            const {url,options} = calls.at(-1);
            assert.equal(url, 'http://localhost:8000/api' + endpoint);
            assert.equal(options.method, method);
            assert.equal(options.credentials, 'include');
            assert.equal(options.headers['X-CSRF-Token'], endpoint === '/login' ? 'initial-test-token' : 'rotated-test-token');
            assert.deepEqual(options.body ? JSON.parse(options.body) : undefined, body);
        }
        globalThis.fetch = async () => new Response(JSON.stringify({message:'Not authorized'}), {status:403});
        await assert.rejects(api.cancel('2'), /Not authorized/);
    } finally {
        globalThis.fetch = previousFetch;
    }
});
