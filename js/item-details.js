// js/item-details.js
// Opens one item in a dialog on the Item Listings page and shows what can be
// done with it: claim it, hand it in, or mark it as returned (with Undo).

const detailsDialog = document.getElementById('item-details');
const detailsActions = document.getElementById('details-actions');

function createActionButton(text, action) {
    const button = createElement('button', 'button button--primary', text);
    button.type = 'button';
    button.addEventListener('click', action);
    return button;
}

function createActionLink(text, address, className) {
    const link = createElement('a', className, text);
    link.href = address;
    return link;
}

function changeStatus(item, newStatus) {
    const oldStatus = item.status;
    setItemStatus(item.id, newStatus);
    detailsDialog.close();
    showItems();

    const message = newStatus === 'returned' ? 'is marked as returned.' : 'is open again.';
    showToast('"' + item.title + '" ' + message, function () {
        setItemStatus(item.id, oldStatus);
        showItems();
    });
}

// The advice and buttons depend on the kind of item and on who reported it
function showActions(item) {
    const advice = document.getElementById('details-advice');
    detailsActions.replaceChildren();

    if (item.status === 'returned') {
        advice.textContent = 'This item is back with its owner.';
    } else if (item.isMine) {
        advice.textContent = 'You reported this item.';
    } else if (item.type === 'lost') {
        advice.textContent = 'Found it? Hand it in at the ' + DESK.name + ', ' + DESK.place + '.';
    } else {
        advice.textContent = 'Is it yours? Get a claim slip, then collect it at the ' + DESK.name + ', ' + DESK.place + '.';
    }

    if (item.isMine && item.status === 'open') {
        detailsActions.append(createActionButton('Mark as returned', function () { changeStatus(item, 'returned'); }));
    } else if (item.isMine) {
        detailsActions.append(createActionButton('Open it again', function () { changeStatus(item, 'open'); }));
    } else if (canBeClaimed(item)) {
        const earlierClaim = findClaimByItem(item.id);
        if (earlierClaim) {
            detailsActions.append(createActionLink('View claim slip', 'claim.html?claim=' + earlierClaim.number, 'button'));
        }
        detailsActions.append(createActionLink('Claim this item', 'claim.html?item=' + item.id, 'button button--primary'));
    }
}

function openDetails(id) {
    const item = findItem(id);
    if (!item) {
        showToast('That item is no longer in the listings.');
        return;
    }

    document.getElementById('details-picture').replaceChildren(createItemPicture(item));
    document.getElementById('details-badge').replaceChildren(createStatusBadge(item));
    document.getElementById('details-title').textContent = item.title;
    document.getElementById('details-description').textContent = item.description;
    document.getElementById('details-category').textContent = CATEGORIES[item.category].label;
    document.getElementById('details-location').textContent = LOCATIONS[item.location].label;
    document.getElementById('details-date').textContent = formatDate(item.date) + ' (' + describeDaysAgo(item.date).toLowerCase() + ')';
    showActions(item);
    detailsDialog.showModal();
}

// One listener for every card. Ctrl+click still opens the item in a new tab.
itemList.addEventListener('click', function (event) {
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

// Cards on the Home page link here as items.html?item=ID
const linkedItemId = new URLSearchParams(window.location.search).get('item');
if (linkedItemId) {
    openDetails(linkedItemId);
    window.history.replaceState(null, '', 'items.html');
}
