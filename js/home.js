// js/home.js
// Fills in the Home page: how many items are lost, found and returned,
// and the newest reports.

const RECENT_ITEM_COUNT = 4;

async function showHome() {
    const items = await loadItems();

    document.querySelectorAll('[data-count]').forEach(function (counter) {
        counter.textContent = countByStatus(items, counter.dataset.count);
    });

    const recentItems = items
        .filter(function (item) { return item.status === 'open'; })
        .sort(function (a, b) { return b.date.localeCompare(a.date); })
        .slice(0, RECENT_ITEM_COUNT);
    document.getElementById('recent-items').replaceChildren(...recentItems.map(createItemCard));
}

runWithMessage(showHome);
