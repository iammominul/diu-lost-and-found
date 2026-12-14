// js/claim.js
// Claim Item page. It shows one of three things:
//   claim.html?item=ID        the claim form for a found item
//   claim.html?claim=NUMBER   the claim slip, ready to print
//   anything else             a message that there is nothing to claim

const claimForm = document.getElementById('claim-form');
const studentIdInput = document.getElementById('student-id');
const pageAddress = new URLSearchParams(window.location.search);

function showSection(id) {
    ['claim-section', 'slip-section', 'missing-section'].forEach(function (sectionId) {
        document.getElementById(sectionId).hidden = sectionId !== id;
    });
}

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

function showSlip(claim, item) {
    setText('slip-number', claim.number);
    setText('slip-item', item.title);
    setText('slip-category', CATEGORIES[item.category].label);
    setText('slip-found', LOCATIONS[item.location].label + ', ' + formatDate(item.date));
    setText('slip-name', claim.name);
    setText('slip-student-id', claim.studentId);
    setText('slip-proof', claim.proof);
    setText('slip-date', formatDate(claim.date));
    showSection('slip-section');
}

function submitClaim(event, item) {
    event.preventDefault();
    if (!checkForm(claimForm)) {
        return;
    }

    const studentId = studentIdInput.value.trim();
    const earlierClaim = findClaimByStudent(item.id, studentId);
    if (earlierClaim) {
        showFieldError(studentIdInput, 'This student ID already has claim slip ' + earlierClaim.number + ' for this item.');
        studentIdInput.focus();
        return;
    }

    const claim = {
        number: nextClaimNumber(),
        itemId: item.id,
        name: document.getElementById('claimant-name').value.trim(),
        studentId: studentId,
        proof: document.getElementById('proof').value.trim(),
        date: todayText(),
    };
    if (!addClaim(claim)) {
        document.getElementById('form-message').hidden = false;
        return;
    }

    // Change the address, so reloading the page shows the slip again
    window.history.replaceState(null, '', 'claim.html?claim=' + claim.number);
    showSlip(claim, item);
    document.getElementById('slip-heading').focus();
}

function openPage() {
    const claim = findClaim(pageAddress.get('claim'));
    const item = findItem(claim ? claim.itemId : pageAddress.get('item'));

    if (claim && item) {
        showSlip(claim, item);
    } else if (item && canBeClaimed(item)) {
        document.getElementById('claim-item').replaceChildren(createItemCard(item));
        setUpValidation(claimForm);
        claimForm.addEventListener('submit', function (event) { submitClaim(event, item); });
        showSection('claim-section');
    } else {
        showSection('missing-section');
    }
}

document.getElementById('print-slip').addEventListener('click', function () { window.print(); });
openPage();
