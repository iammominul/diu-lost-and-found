// js/item-list.js
// Feature 1: search, filter and sort the item listings without reloading the page.
//
// How it works: the items are loaded from the server once. Every time a control
// changes, showItems() takes all of them, keeps the ones that match, sorts them
// and draws their cards again.

const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category-filter');
const locationSelect = document.getElementById('location-filter');
const sortSelect = document.getElementById('sort');
const statusChips = Array.from(document.querySelectorAll('.chip'));
const itemList = document.getElementById('item-list');
const resultCount = document.getElementById('result-count');
const emptyState = document.getElementById('empty-state');

let allItems = null;    // filled by openListings()
let selectedStatus = 'all';

// Lower case with single spaces, so "  Black   UMBRELLA" matches "black umbrella"
function normalize(text) {
    return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

// Every word typed must appear somewhere in the item, in any order
function matchesSearch(item) {
    const itemText = normalize([
        item.title,
        item.description,
        CATEGORIES[item.category].label,
        LOCATIONS[item.location].label,
    ].join(' '));
    return normalize(searchInput.value).split(' ').every(function (word) {
        return itemText.includes(word);
    });
}

function matchesDropdowns(item) {
    return (categorySelect.value === 'all' || item.category === categorySelect.value)
        && (locationSelect.value === 'all' || item.location === locationSelect.value);
}

function matchesStatus(item, status) {
    return status === 'all' || getDisplayStatus(item) === status;
}

function sortItems(items) {
    return items.slice().sort(function (a, b) {
        if (sortSelect.value === 'title') {
            return a.title.localeCompare(b.title);
        }
        // "YYYY-MM-DD" text sorts correctly as plain text
        const oldestFirst = a.date.localeCompare(b.date);
        return sortSelect.value === 'oldest' ? oldestFirst : -oldestFirst;
    });
}

// The number on each chip is how many items that chip would list
function updateChips(items) {
    statusChips.forEach(function (chip) {
        const status = chip.dataset.status;
        const count = items.filter(function (item) { return matchesStatus(item, status); }).length;
        chip.querySelector('.chip-count').textContent = count;
        chip.setAttribute('aria-pressed', String(status === selectedStatus));
    });
}

function showItems() {
    if (!allItems) {
        return;     // still loading
    }
    const matchingItems = allItems.filter(function (item) {
        return matchesSearch(item) && matchesDropdowns(item);
    });
    const visibleItems = sortItems(matchingItems.filter(function (item) {
        return matchesStatus(item, selectedStatus);
    }));

    itemList.replaceChildren(...visibleItems.map(function (item) { return createItemCard(item, 'h2'); }));
    updateChips(matchingItems);

    resultCount.textContent = 'Showing ' + visibleItems.length + ' of ' + allItems.length + ' items';
    emptyState.hidden = visibleItems.length > 0;
    if (visibleItems.length === 0) {
        showEmptyState();
    }
}

// Nothing to show: either nothing is reported yet, or nothing matches
function showEmptyState() {
    if (allItems.length === 0) {
        fillState(emptyState, 'fa-box-open', 'No items yet', 'Items appear here as soon as someone reports one.');
        return;
    }
    const searchText = searchInput.value.trim();
    fillState(
        emptyState,
        'fa-magnifying-glass',
        searchText ? 'No items match "' + searchText + '"' : 'No items match these filters',
        'Try another word, or look at all items.',
        createStateButton('Clear search and filters', clearFilters)
    );
}

function findItem(id) {
    return allItems.find(function (item) { return item.id === id; });
}

function clearFilters() {
    searchInput.value = '';
    categorySelect.value = 'all';
    locationSelect.value = 'all';
    selectedStatus = 'all';
    showItems();
    searchInput.focus();
}

fillSelect(categorySelect, CATEGORIES);
fillSelect(locationSelect, LOCATIONS);

searchInput.addEventListener('input', showItems);
[categorySelect, locationSelect, sortSelect].forEach(function (select) {
    select.addEventListener('change', showItems);
});
statusChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
        selectedStatus = chip.dataset.status;
        showItems();
    });
});

// Pressing Enter in the search box must not reload the page
document.getElementById('filters').addEventListener('submit', function (event) {
    event.preventDefault();
});

// After a report is sent, items.html?new=ID points out the new item
function showNewItem() {
    const newItem = findItem(new URLSearchParams(window.location.search).get('new'));
    if (!newItem) {
        return;
    }
    const newCard = itemList.querySelector('[data-item-id="' + newItem.id + '"]');
    newCard.classList.add('item-card--new');
    if (newItem.type === 'found') {
        // Stays on the page, because handing the item in is the next step
        const handInNote = document.getElementById('hand-in-note');
        handInNote.hidden = false;
        handInNote.scrollIntoView({ block: 'center' });
    } else {
        newCard.scrollIntoView({ block: 'center' });
    }
    showToast('"' + newItem.title + '" was added to the listings.');
    // Remove ?new=ID from the address, so a reload doesn't repeat the message
    window.history.replaceState(null, '', 'items.html');
}

// The numbers on the Home page link here as items.html?status=lost
function useLinkedStatus() {
    const linkedStatus = new URLSearchParams(window.location.search).get('status');
    if (statusChips.some(function (chip) { return chip.dataset.status === linkedStatus; })) {
        selectedStatus = linkedStatus;
    }
}

async function openListings() {
    allItems = await loadItems();
    useLinkedStatus();
    showItems();
    showNewItem();
    openLinkedItem();
}

runWithMessage(openListings);
