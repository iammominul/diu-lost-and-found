// js/admin.js
// Admin page: all reports and claims in two tables, with search.
// The admin can mark items as returned, hide them or delete them. The server
// checks the login again for every request, so this page only shows the buttons.

const searchInput = document.getElementById('search');
const statusFilter = document.getElementById('status-filter');
const viewButtons = Array.from(document.querySelectorAll('[data-view]'));
const emptyMessage = document.getElementById('empty-message');
const deleteDialog = document.getElementById('delete-dialog');

let allItems = [];
let allClaims = [];
let selectedView = 'reports';
let itemToDelete = null;
let isSaving = false;   // one change at a time

// Every word typed must appear somewhere in the row
function matchesSearch(rowTexts) {
    const rowText = rowTexts.join(' ').toLowerCase();
    return searchInput.value.toLowerCase().trim().split(/\s+/).every(function (word) {
        return rowText.includes(word);
    });
}

// "Hidden" lists every hidden report, whatever its status is
function matchesStatus(item) {
    if (statusFilter.value === 'hidden') {
        return item.isHidden;
    }
    return statusFilter.value === 'all' || getDisplayStatus(item) === statusFilter.value;
}

function matchesReport(item) {
    return matchesSearch([
        item.title,
        item.description,
        CATEGORIES[item.category].label,
        LOCATIONS[item.location].label,
        getDisplayStatus(item),
        item.isHidden ? 'hidden' : '',
    ]);
}

// The student ID is found with and without its hyphens
function matchesClaim(claim) {
    return matchesSearch([
        claim.number, claim.itemTitle, claim.name, claim.proof,
        claim.studentId, claim.studentId.replaceAll('-', ''),
    ]);
}

// ---------- Tables ----------

// On phones each row becomes a card, and the label is shown before the value
function createCell(label, ...content) {
    const cell = createElement('td', '');
    cell.dataset.label = label;
    const box = createElement('div', 'cell');
    box.append(...content);
    cell.append(box);
    return cell;
}

// The id lets the same button get the focus back after the table is drawn again.
// Screen readers also hear which item the button belongs to.
function createButton(id, text, title, className, action) {
    const button = createElement('button', 'button button--small ' + className, text);
    button.type = 'button';
    button.id = id;
    button.setAttribute('aria-label', text + ': ' + title);
    button.addEventListener('click', action);
    return button;
}

function createStatusButton(idStart, itemId, title, status) {
    const isReturned = status === 'returned';
    return createButton(idStart + itemId, isReturned ? 'Open again' : 'Mark as returned', title, 'button--status', function () {
        saveChange(
            itemId,
            { status: isReturned ? 'open' : 'returned' },
            { status: status },
            '"' + title + '" ' + (isReturned ? 'is open again.' : 'is marked as returned.')
        );
    });
}

// The number of claims opens the claims for this item
function createClaimCount(item) {
    if (item.claimCount === 0) {
        return '0';
    }
    const button = createElement('button', 'link-button', String(item.claimCount));
    button.type = 'button';
    button.setAttribute('aria-label', item.claimCount + ' claims: ' + item.title);
    button.addEventListener('click', function () {
        searchInput.value = item.title;
        showView('claims');
    });
    return button;
}

function createReportRow(item) {
    const badges = createElement('div', 'badges');
    badges.append(createStatusBadge(item));
    if (item.isHidden) {
        badges.append(createElement('span', 'badge badge--hidden', 'Hidden'));
    }
    const text = createElement('div', 'report-text');
    text.append(badges, createElement('strong', '', item.title), createElement('p', 'cell-note', item.description));
    const report = createElement('div', 'report-summary');
    report.append(createItemPicture(item), text);

    const hideButton = createButton('hide-' + item.id, item.isHidden ? 'Show' : 'Hide', item.title, 'button--hide', function () {
        saveChange(
            item.id,
            { isHidden: !item.isHidden },
            { isHidden: item.isHidden },
            '"' + item.title + '" ' + (item.isHidden ? 'is visible again.' : 'is hidden from visitors.')
        );
    });
    const deleteButton = createButton('delete-' + item.id, 'Delete', item.title, 'button--danger', function () { askToDelete(item); });
    const actions = createElement('div', 'row-actions');
    actions.append(createStatusButton('status-', item.id, item.title, item.status), hideButton, deleteButton);

    const row = document.createElement('tr');
    row.append(
        createCell('Report', report),
        createCell('Place and date', LOCATIONS[item.location].label, createElement('p', 'cell-note', formatDate(item.date))),
        createCell('Claims', createClaimCount(item)),
        createCell('Actions', actions)
    );
    return row;
}

function createClaimRow(claim) {
    const row = document.createElement('tr');
    row.append(
        createCell('Slip', createElement('strong', '', claim.number), createElement('p', 'cell-note', formatDate(claim.date))),
        createCell('Item', claim.itemTitle),
        createCell('Claimed by', claim.name, createElement('p', 'cell-note', claim.studentId)),
        createCell('Owner\'s detail', claim.proof),
        createCell('Actions', createStatusButton('claim-' + claim.number + '-', claim.itemId, claim.itemTitle, claim.itemStatus))
    );
    return row;
}

function showView(view) {
    selectedView = view;
    showTables();
}

function clearSearch() {
    searchInput.value = '';
    statusFilter.value = 'all';
    showTables();
    searchInput.focus();
}

// otherCount is how many rows the other table has for the same search, so a
// student ID typed in the wrong table is still found
function showEmptyMessage(otherCount) {
    const searchText = searchInput.value.trim();
    if (!searchText && selectedView === 'reports' && statusFilter.value !== 'all') {
        fillState(emptyMessage, 'fa-magnifying-glass', 'No reports with this status', 'Choose another status, or look at all reports.',
            createStateButton('Show all reports', clearSearch));
        return;
    }
    if (!searchText) {
        fillState(emptyMessage, 'fa-box-open', 'No ' + selectedView + ' yet', 'New ones appear here by themselves.');
        return;
    }

    const otherView = selectedView === 'reports' ? 'claims' : 'reports';
    const title = 'No ' + selectedView + ' match "' + searchText + '"';
    if (otherCount > 0) {
        fillState(
            emptyMessage, 'fa-magnifying-glass', title,
            'There are matches under ' + (otherView === 'claims' ? 'Claims' : 'Reports') + ': ' + otherCount + '.',
            createStateButton('Show matching ' + otherView, function () { showView(otherView); })
        );
    } else {
        fillState(emptyMessage, 'fa-magnifying-glass', title, 'Check the spelling or the number.',
            createStateButton('Clear search', clearSearch));
    }
}

function showTables() {
    const focusedId = document.activeElement.id;
    const items = allItems.filter(function (item) { return matchesStatus(item) && matchesReport(item); });
    const claims = allClaims.filter(matchesClaim);
    const rowCount = selectedView === 'reports' ? items.length : claims.length;

    document.querySelector('#reports-table tbody').replaceChildren(...items.map(createReportRow));
    document.querySelector('#claims-table tbody').replaceChildren(...claims.map(createClaimRow));
    document.getElementById('reports-table').hidden = selectedView !== 'reports' || rowCount === 0;
    document.getElementById('claims-table').hidden = selectedView !== 'claims' || rowCount === 0;

    const searchLabel = selectedView === 'reports' ? 'Search reports' : 'Search slip, item, name or student ID';
    statusFilter.hidden = selectedView !== 'reports';
    searchInput.placeholder = searchLabel;
    searchInput.setAttribute('aria-label', searchLabel);

    viewButtons.forEach(function (button) {
        const count = button.dataset.view === 'reports' ? items.length : claims.length;
        button.querySelector('.chip-count').textContent = count;
        button.setAttribute('aria-pressed', String(button.dataset.view === selectedView));
    });

    emptyMessage.hidden = rowCount > 0;
    if (rowCount === 0) {
        showEmptyMessage(selectedView === 'reports' ? claims.length : items.length);
    }

    if (focusedId && document.getElementById(focusedId)) {
        document.getElementById(focusedId).focus();
    }
}

// ---------- Changes ----------

// The login ended (or never happened): go to the login page
function leaveIfLoggedOut(error) {
    if (error.status === 401) {
        rememberAdmin(false);
        window.location.replace('admin-login.html');
    }
}

async function loadTables() {
    try {
        [allItems, allClaims] = await Promise.all([loadAdminItems(), loadAdminClaims()]);
    } catch (error) {
        leaveIfLoggedOut(error);
        throw error;
    }
    rememberAdmin(true);
    document.getElementById('admin-content').hidden = false;
    showTables();
}

// Sends one change, then shows the new state. undoChange brings the old state back.
async function saveChange(id, change, undoChange, message) {
    if (isSaving) {
        return;
    }
    isSaving = true;
    const row = document.activeElement.closest('tr');
    if (row) {
        row.setAttribute('aria-busy', 'true');
    }
    try {
        await changeItem(id, change);
        await loadTables();
        showToast(message, undoChange && function () { saveChange(id, undoChange, null, 'The change was undone.'); });
    } catch (error) {
        leaveIfLoggedOut(error);
        showErrorToast(error.message);
        if (row) {
            row.removeAttribute('aria-busy');
        }
    }
    isSaving = false;
}

function askToDelete(item) {
    itemToDelete = item;
    document.getElementById('delete-title').textContent = 'Delete "' + item.title + '"?';
    const claims = item.claimCount === 1 ? '1 claim' : item.claimCount + ' claims';
    document.getElementById('delete-text').textContent = 'This deletes the report'
        + (item.claimCount > 0 ? ' and ' + claims : '') + '. You can\'t undo this.';
    deleteDialog.returnValue = '';
    deleteDialog.showModal();
}

// The dialog closes with the value of the button that was pressed
deleteDialog.addEventListener('close', async function () {
    if (deleteDialog.returnValue !== 'delete') {
        return;
    }
    try {
        await deleteItem(itemToDelete.id);
        await loadTables();
        showToast('"' + itemToDelete.title + '" was deleted.');
    } catch (error) {
        leaveIfLoggedOut(error);
        showErrorToast(error.message);
    }
});

searchInput.addEventListener('input', showTables);
statusFilter.addEventListener('change', showTables);
viewButtons.forEach(function (button) {
    button.addEventListener('click', function () { showView(button.dataset.view); });
});
document.getElementById('admin-search').addEventListener('submit', function (event) { event.preventDefault(); });

document.getElementById('log-out').addEventListener('click', async function () {
    try {
        await logOut();
        rememberAdmin(false);
        window.location.replace('admin-login.html');
    } catch (error) {
        showErrorToast(error.message);
    }
});

runWithMessage(loadTables);
