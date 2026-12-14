// js/api.js
// The only file that talks to the server. Each request goes to a PHP file in
// api/ with fetch(), and both sides send their data as JSON text.

// What went wrong: a message to show, the HTTP status and, for forms, one
// message per field
class RequestError extends Error {
    constructor(message, status, fieldErrors) {
        super(message);
        this.status = status;
        this.fieldErrors = fieldErrors || {};
    }
}

// Sends one request and returns the answer. Throws a RequestError when it fails.
async function askServer(method, address, data) {
    if (window.location.protocol === 'file:') {
        throw new RequestError('This page needs its server. Double-click start.bat and open http://localhost:8000.');
    }

    const options = { method: method };
    if (data) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(data);
    }

    let response;
    try {
        response = await fetch(address, options);
    } catch (error) {
        throw new RequestError('The server could not be reached. Check your internet connection and try again.');
    }

    let answer;
    try {
        answer = await response.json();
    } catch (error) {
        // Not JSON: the server itself has a problem
        throw new RequestError('The server has a problem. Please try again in a moment.', response.status);
    }
    if (!response.ok) {
        throw new RequestError(answer.error, response.status, answer.fieldErrors);
    }
    return answer;
}

// ---------- Items ----------

async function loadItems() {
    const answer = await askServer('GET', 'api/items.php');
    return answer.items;
}

// Returns {id} of the new item
function addItem(item) {
    return askServer('POST', 'api/items.php', item);
}

// "lost", "found" or "returned": what the badges, chips and counts use
function getDisplayStatus(item) {
    return item.status === 'returned' ? 'returned' : item.type;
}

function countByStatus(items, status) {
    return items.filter(function (item) { return getDisplayStatus(item) === status; }).length;
}

// Only found items that are still waiting can be claimed
function canBeClaimed(item) {
    return item.type === 'found' && item.status === 'open';
}

// ---------- Claims ----------

// Returns {number, studentId, date} for the slip
function addClaim(claim) {
    return askServer('POST', 'api/claims.php', claim);
}

// The server never shows claims to visitors. So that people can open their own
// slip again, it is also kept in Local Storage of the browser that made it.
const SLIPS_KEY = 'diu-lost-found-slips';

function loadSlips() {
    try {
        const slips = JSON.parse(localStorage.getItem(SLIPS_KEY));
        return Array.isArray(slips) ? slips : [];
    } catch (error) {
        return [];
    }
}

// Returns false when the browser can't save it
function saveSlip(slip) {
    try {
        localStorage.setItem(SLIPS_KEY, JSON.stringify(loadSlips().concat(slip)));
        return true;
    } catch (error) {
        return false;
    }
}

function findSlip(number) {
    return loadSlips().find(function (slip) { return slip.number === number; });
}

function findSlipByItem(itemId) {
    return loadSlips().find(function (slip) { return slip.itemId === itemId; });
}

// ---------- Admin ----------

// Returns {admin: username} or {admin: null}
function getSession() {
    return askServer('GET', 'api/session.php');
}

function logIn(username, password) {
    return askServer('POST', 'api/session.php', { username: username, password: password });
}

function logOut() {
    return askServer('DELETE', 'api/session.php');
}

// All items, also the hidden ones, with isHidden and claimCount
async function loadAdminItems() {
    const answer = await askServer('GET', 'api/admin-items.php');
    return answer.items;
}

async function loadAdminClaims() {
    const answer = await askServer('GET', 'api/admin-claims.php');
    return answer.claims;
}

// change is {status: 'open' or 'returned'} or {isHidden: true or false}
function changeItem(id, change) {
    return askServer('PATCH', 'api/admin-items.php', { id: id, ...change });
}

function deleteItem(id) {
    return askServer('DELETE', 'api/admin-items.php', { id: id });
}
