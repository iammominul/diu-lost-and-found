// js/storage.js
// The only file that reads and writes saved data. Items are kept in the
// browser's Local Storage as JSON text, so they stay after the page is closed.

const ITEMS_KEY = 'diu-lost-found-items';

// Returns the saved list, or null when nothing (or something unreadable) is saved
function readList(key) {
    try {
        const list = JSON.parse(localStorage.getItem(key));
        return Array.isArray(list) ? list : null;
    } catch (error) {
        return null;
    }
}

// Returns false when the browser can't save, for example because storage is full
function writeList(key, list) {
    try {
        localStorage.setItem(key, JSON.stringify(list));
        return true;
    } catch (error) {
        return false;
    }
}

// On the first visit there is nothing saved yet, so start with the sample items
function loadItems() {
    const savedItems = readList(ITEMS_KEY);
    if (savedItems) {
        return savedItems;
    }
    const sampleItems = createSampleItems();
    writeList(ITEMS_KEY, sampleItems);
    return sampleItems;
}

function findItem(id) {
    return loadItems().find(function (item) { return item.id === id; });
}

// New items go to the front of the list
function addItem(item) {
    return writeList(ITEMS_KEY, [item].concat(loadItems()));
}

// "lost", "found" or "returned": what the badges, chips and counts use
function getDisplayStatus(item) {
    return item.status === 'returned' ? 'returned' : item.type;
}

function countByStatus(items, status) {
    return items.filter(function (item) { return getDisplayStatus(item) === status; }).length;
}

function setItemStatus(id, status) {
    const items = loadItems();
    items.find(function (item) { return item.id === id; }).status = status;
    return writeList(ITEMS_KEY, items);
}

// Goes back to the sample items. Returns a function that undoes it.
function resetDemo() {
    const savedItems = loadItems();
    writeList(ITEMS_KEY, createSampleItems());
    return function () {
        writeList(ITEMS_KEY, savedItems);
    };
}
