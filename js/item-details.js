// js/item-details.js
// Opens one item in a dialog on the Item Listings page and shows what can be
// done with it: hand it in, or claim it.

const detailsDialog = document.getElementById('item-details');
const detailsActions = document.getElementById('details-actions');

function createActionLink(text, address, className) {
    const link = createElement('a', className, text);
    link.href = address;
    return link;
}

// The advice and buttons depend on the kind of item
function showActions(item) {
    const advice = document.getElementById('details-advice');
    detailsActions.replaceChildren();

    if (item.status === 'returned') {
        advice.textContent = 'This item is back with its owner.';
    } else if (item.type === 'lost') {
        advice.textContent = 'Found it? Hand it in at the ' + DESK.name + ', ' + DESK.place + '.';
    } else {
        advice.textContent = 'Is it yours? Get a claim slip, then collect it at the ' + DESK.name + ', ' + DESK.place + '.';
    }

    if (!canBeClaimed(item)) {
        return;
    }
    const claimAddress = 'claim.html?item=' + item.id;
    const slip = findSlipByItem(item.id);
    if (slip) {
        // Someone else can still use the same computer, so claiming stays possible
        advice.textContent = 'You have slip ' + slip.number + ' for this item. Take it to the ' + DESK.name + ', ' + DESK.place + '.';
        detailsActions.append(
            createActionLink('Claim with another ID', claimAddress, 'button'),
            createActionLink('View claim slip', 'claim.html?claim=' + slip.number, 'button button--primary')
        );
    } else {
        detailsActions.append(createActionLink('Claim this item', claimAddress, 'button button--primary'));
    }
}

function openDetails(id) {
    const item = findItem(id);
    if (!item) {
        showErrorToast('That item is no longer in the listings.');
        return;
    }

    document.getElementById('details-picture').replaceChildren(createItemPicture(item));
    document.getElementById('details-badge').replaceChildren(createStatusBadge(item));
    document.getElementById('details-title').textContent = item.title;
    document.getElementById('details-description').textContent = item.description;
    document.getElementById('details-category').textContent = CATEGORIES[item.category].label;
    document.getElementById('details-location').textContent = LOCATIONS[item.location].label;
    const date = formatDate(item.date);
    const daysAgo = describeDaysAgo(item.date);
    document.getElementById('details-date').textContent = daysAgo === date ? date : date + ' (' + daysAgo.toLowerCase() + ')';
    showActions(item);
    detailsDialog.showModal();
}

// One listener for every card. Ctrl+click still opens the item in a new tab.
document.getElementById('item-list').addEventListener('click', function (event) {
    const link = event.target.closest('a');
    if (link && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        openDetails(link.closest('.item-card').dataset.itemId);
    }
});

document.getElementById('details-close').addEventListener('click', function () { detailsDialog.close(); });

// A click on the dark area around the dialog also closes it
detailsDialog.addEventListener('click', function (event) {
    if (event.target === detailsDialog) {
        detailsDialog.close();
    }
});

// Cards on the Home page link here as items.html?item=ID. Called by
// js/item-list.js when the items are loaded.
function openLinkedItem() {
    const linkedItemId = new URLSearchParams(window.location.search).get('item');
    if (linkedItemId) {
        openDetails(linkedItemId);
        window.history.replaceState(null, '', 'items.html');
    }
}
