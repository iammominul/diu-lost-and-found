// js/dates.js
// Dates are saved as "YYYY-MM-DD" text, the same format <input type="date"> uses.

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function toDateText(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
}

function todayText() {
    return toDateText(new Date());
}

function dateTextDaysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return toDateText(date);
}

function parseDateText(dateText) {
    const [year, month, day] = dateText.split('-').map(Number);
    return new Date(year, month - 1, day);
}

// "Today", "Yesterday" or "5 days ago"
function describeDaysAgo(dateText) {
    const days = Math.round((parseDateText(todayText()) - parseDateText(dateText)) / DAY_IN_MS);
    if (days <= 0) {
        return 'Today';
    }
    return days === 1 ? 'Yesterday' : days + ' days ago';
}

// "10 Dec 2026"
function formatDate(dateText) {
    return parseDateText(dateText).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
