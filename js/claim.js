// js/claim.js
// Claim Item page. It shows one of three things:
//   claim.html?item=ID        the claim form for a found item
//   claim.html?claim=NUMBER   the claim slip, ready to print
//   anything else             a message that there is nothing to claim

const claimForm = document.getElementById('claim-form');
const claimButton = claimForm.querySelector('[type="submit"]');
const formMessage = document.getElementById('form-message');
const pageAddress = new URLSearchParams(window.location.search);

function showSection(id) {
    ['claim-section', 'slip-section', 'missing-section'].forEach(function (sectionId) {
        document.getElementById(sectionId).hidden = sectionId !== id;
    });
    // The slip has its own title
    document.getElementById('claim-header').hidden = id === 'slip-section';
}

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

// The item next to the form. It is not a link here, because leaving the page
// would lose what is typed. The description can ask the owner for a detail.
function showItem(item) {
    const card = createItemCard(item, 'h2');
    card.querySelector('.item-title a').replaceWith(item.title);
    card.querySelector('.item-body').append(createElement('p', 'item-description', item.description));
    document.getElementById('claim-item').replaceChildren(card);
}

// slip holds the claim and, in slip.item, the facts about the item
function showSlip(slip) {
    const item = slip.item;
    setText('slip-number', slip.number);
    setText('slip-item', item.title);
    setText('slip-category', CATEGORIES[item.category].label);
    setText('slip-found', LOCATIONS[item.location].label + ', ' + formatDate(item.date));
    setText('slip-name', slip.name);
    setText('slip-student-id', slip.studentId);
    setText('slip-proof', slip.proof);
    setText('slip-date', formatDate(slip.date));
    document.title = 'Claim slip ' + slip.number + ' | DIU Lost and Found';
    showSection('slip-section');
}

async function submitClaim(event, item) {
    event.preventDefault();
    formMessage.hidden = true;
    if (!checkForm(claimForm)) {
        return;
    }

    const claim = {
        itemId: item.id,
        name: claimForm.elements.name.value.trim(),
        studentId: claimForm.elements.studentId.value.trim(),
        proof: claimForm.elements.proof.value.trim(),
    };

    setSending(claimButton, true);
    try {
        // The server adds the slip number and the date
        const answer = await addClaim(claim);
        const slip = { ...claim, ...answer, item: item };
        if (saveSlip(slip)) {
            // Change the address, so reloading the page shows the slip again
            window.history.replaceState(null, '', 'claim.html?claim=' + slip.number);
        }
        showSlip(slip);
        document.getElementById('slip-heading').focus();
    } catch (error) {
        setSending(claimButton, false);
        formMessage.textContent = error.message;
        formMessage.hidden = false;
        showServerErrors(claimForm, error.fieldErrors);
    }
}

async function openPage() {
    const slip = findSlip(pageAddress.get('claim'));
    if (slip) {
        showSlip(slip);
        return;
    }

    const items = await loadItems();
    const item = items.find(function (item) { return item.id === pageAddress.get('item'); });
    if (item && canBeClaimed(item)) {
        showItem(item);
        setUpValidation(claimForm);
        claimForm.addEventListener('submit', function (event) { submitClaim(event, item); });
        showSection('claim-section');
    } else {
        showSection('missing-section');
    }
}

document.getElementById('print-slip').addEventListener('click', function () { window.print(); });
runWithMessage(openPage);
