// js/report-form.js
// Feature 2: add a reported item.
//
// The form is checked first (js/form-validation.js). Then the new item is saved
// and the Item Listings page opens with the item highlighted.

const reportForm = document.getElementById('report-form');
const dateInput = document.getElementById('date');
const formMessage = document.getElementById('form-message');

// The questions change with the kind of report
const QUESTIONS = {
    lost: {
        location: 'Where did you lose it?',
        date: 'When did you lose it?',
        description: 'Describe it so that others can recognise it: colour, brand, marks.',
    },
    found: {
        location: 'Where did you find it?',
        date: 'When did you find it?',
        description: 'Leave out one detail that only the owner would know. The desk can ask for it.',
    },
};

function getReportType() {
    return reportForm.elements.type.value;
}

function showQuestions() {
    const type = getReportType();
    document.getElementById('location-label').textContent = QUESTIONS[type].location;
    document.getElementById('date-label').textContent = QUESTIONS[type].date;
    document.getElementById('description-hint').textContent = QUESTIONS[type].description;
    document.getElementById('found-note').hidden = type !== 'found';
}

function createItemFromForm() {
    const fields = reportForm.elements;
    return {
        id: 'item-' + Date.now(),
        type: getReportType(),
        status: 'open',
        title: fields.title.value.trim(),
        category: fields.category.value,
        location: fields.location.value,
        date: fields.date.value,
        description: fields.description.value.trim(),
        photo: photoData,
        isMine: true,
    };
}

function submitReport(event) {
    event.preventDefault();
    formMessage.hidden = true;

    if (!checkForm(reportForm)) {
        return;
    }

    const item = createItemFromForm();
    if (addItem(item)) {
        window.location.href = 'items.html?new=' + item.id;
    } else {
        formMessage.textContent = 'The report could not be saved because this browser\'s storage is full or turned off.'
            + (photoData ? ' Try again without the photo.' : '');
        formMessage.hidden = false;
    }
}

fillSelect(document.getElementById('category'), CATEGORIES);
fillSelect(document.getElementById('location'), LOCATIONS);
dateInput.max = todayText();
dateInput.value = todayText();

// Links such as report.html?type=found choose the kind of report in advance
if (new URLSearchParams(window.location.search).get('type') === 'found') {
    reportForm.elements.type.value = 'found';
}

showQuestions();
setUpValidation(reportForm);
reportForm.addEventListener('submit', submitReport);
document.querySelectorAll('[name="type"]').forEach(function (choice) {
    choice.addEventListener('change', showQuestions);
});
