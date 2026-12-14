// js/campus-data.js
// Campus names used by every page. Change a place, a category or the desk here
// and the forms, filters and cards all follow. A new category or place also has
// to be added to the list in backend/validation.php.

const CATEGORIES = {
    'id-card': { label: 'ID card', icon: 'fa-id-card' },
    'phone': { label: 'Phone', icon: 'fa-mobile-screen' },
    'electronics': { label: 'Charger or earbuds', icon: 'fa-headphones' },
    'laptop': { label: 'Laptop', icon: 'fa-laptop' },
    'calculator': { label: 'Calculator', icon: 'fa-calculator' },
    'wallet': { label: 'Wallet', icon: 'fa-wallet' },
    'keys': { label: 'Keys', icon: 'fa-key' },
    'bag': { label: 'Bag', icon: 'fa-bag-shopping' },
    'bottle': { label: 'Water bottle', icon: 'fa-bottle-water' },
    'umbrella': { label: 'Umbrella', icon: 'fa-umbrella' },
    'books': { label: 'Book or notes', icon: 'fa-book' },
    'other': { label: 'Other', icon: 'fa-box-open' },
};

const LOCATIONS = {
    'knowledge-tower': { label: 'Knowledge Tower' },
    'inspiration-building': { label: 'Inspiration Building' },
    'ab-4': { label: 'AB-4' },
    'campus-store': { label: 'Campus Store' },
    'library': { label: 'Library' },
    'food-court': { label: 'Food Court' },
    'halls': { label: 'Residential halls' },
    'playground': { label: 'Playground' },
    'mosque': { label: 'Mosque' },
    'university-bus': { label: 'University bus' },
    'other': { label: 'Somewhere else' },
};

// Where found items are handed in and collected
const DESK = {
    name: 'CCTV Control Room',
    place: 'AB-4, Basement-1, Daffodil Smart City',
};

// Adds one <option> per category or location to a <select>
function fillSelect(select, choices) {
    Object.keys(choices).forEach(function (key) {
        select.add(new Option(choices[key].label, key));
    });
}

// Any element with data-desk="name" or data-desk="place" shows the desk details
document.querySelectorAll('[data-desk]').forEach(function (element) {
    element.textContent = DESK[element.dataset.desk];
});
