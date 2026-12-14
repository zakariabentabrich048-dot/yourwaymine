// Communication with our native PHP backend using the Fetch API.
const BASE = 'http://localhost:8000/api';
let csrfToken = '';
let initialState = null;

async function request(path, method = 'GET', body) {
    const headers = { Accept: 'application/json' };
    const options = {
        method: method,
        credentials: 'include', // Keep the PHP session cookie.
        headers: headers
    };

    if (method !== 'GET') {
        headers['X-CSRF-Token'] = csrfToken;
    }
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    const response = await fetch(BASE + path, options);
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        let message = 'Request failed (' + response.status + ')';
        if (data && data.message) message = data.message;
        throw new Error(message);
    }
    if (!data || typeof data !== 'object') {
        throw new Error('Invalid response from the PHP API.');
    }
    if (data.csrfToken) {
        csrfToken = data.csrfToken;
    }
    return data;
}

// StrictMode may mount App twice during development. Share the first request.
function state() {
    if (!initialState) {
        initialState = request('/state').finally(() => { initialState = null; });
    }
    return initialState;
}

function login(input) { return request('/login', 'POST', input); }
function register(input) { return request('/register', 'POST', input); }
function logout() { return request('/logout', 'POST'); }
function offer(input) { return request('/trajets', 'POST', input); }
function edit(id, input) { return request('/trajets/' + id, 'PUT', input); }
function status(id, value) {
    const action = value === 'CANCELLED' ? 'annuler' : 'terminer';
    return request('/trajets/' + id + '/' + action, 'POST');
}
function reserve(input) { return request('/reservations', 'POST', input); }
function cancel(id) { return request('/reservations/' + id + '/annuler', 'POST'); }
function review(input) { return request('/avis', 'POST', input); }
function profile(input) { return request('/profile', 'PUT', input); }
function userStatus(id, value) { return request('/admin/utilisateurs/' + id + '/statut', 'PUT', { status: value }); }
function establishment(input) { return request('/admin/etablissements', 'POST', input); }
function removeReview(id) { return request('/admin/avis/' + id, 'DELETE'); }
function contact(input) {
    return request('/contact', 'POST', input);
}

export const api = {
    state, login, register, logout, offer, edit, status, reserve, cancel,
    review, profile, userStatus, establishment, removeReview,contact
};
