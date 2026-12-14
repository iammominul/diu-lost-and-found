// js/form-validation.js
// Checks form fields and shows a clear message under each one.
// Used by the Report Item, Claim Item and admin login forms. The server checks
// the same rules again in backend/validation.php.
//
// Each field describes its own rules with HTML attributes:
//   required, minlength, maxlength, pattern, max (dates)
//   data-required-message, data-pattern-message   what to say when that rule is broken
// The message goes into the element with the id "FIELD_ID-error".

// Returns what is wrong with a field, or '' when it is fine
function findFieldError(field) {
    const value = field.value.trim();

    if (field.required && value === '') {
        return field.dataset.requiredMessage || 'Fill in this field.';
    }
    if (value === '') {
        return '';
    }
    if (field.minLength > 0 && value.length < field.minLength) {
        return 'Use at least ' + field.minLength + ' characters.';
    }
    if (field.maxLength > 0 && value.length > field.maxLength) {
        return 'Use at most ' + field.maxLength + ' characters.';
    }
    if (field.pattern && !new RegExp('^(?:' + field.pattern + ')$').test(value)) {
        return field.dataset.patternMessage || 'Check the format of this field.';
    }
    if (field.type === 'date' && field.max && value > field.max) {
        return 'The date can\'t be in the future.';
    }
    return '';
}

// Shows a message under the field, or clears it when the message is ''
function showFieldError(field, message) {
    const errorBox = document.getElementById(field.id + '-error');
    field.setAttribute('aria-invalid', String(message !== ''));
    errorBox.textContent = message;
    errorBox.hidden = message === '';
}

function checkField(field) {
    const message = findFieldError(field);
    showFieldError(field, message);
    return message === '';
}

function updateCounter(field) {
    const counter = document.getElementById(field.id + '-counter');
    if (counter) {
        counter.textContent = field.value.length + ' / ' + field.maxLength;
    }
}

// Fields that have a place to show a message
function getCheckedFields(form) {
    return Array.from(form.elements).filter(function (field) {
        return field.id && document.getElementById(field.id + '-error');
    });
}

// Checks the whole form and moves to the first mistake. Returns true when all is fine.
function checkForm(form) {
    const wrongFields = getCheckedFields(form).filter(function (field) { return !checkField(field); });
    if (wrongFields.length > 0) {
        wrongFields[0].focus();
    }
    return wrongFields.length === 0;
}

// While a form is being sent, its button can't be pressed and says so
function setSending(button, isSending) {
    if (isSending) {
        button.dataset.label = button.textContent;
        button.textContent = 'Sending...';
    } else if (button.dataset.label) {
        button.textContent = button.dataset.label;
    }
    button.disabled = isSending;
}

// Shows the messages the server sent back, such as {title: 'Use at least 3 characters.'}
function showServerErrors(form, fieldErrors) {
    const wrongFields = getCheckedFields(form).filter(function (field) { return fieldErrors[field.name]; });
    wrongFields.forEach(function (field) { showFieldError(field, fieldErrors[field.name]); });
    if (wrongFields.length > 0) {
        wrongFields[0].focus();
    }
}

// A field is checked when the user leaves it. After a mistake it is checked on
// every change, so the message disappears as soon as the problem is fixed.
function setUpValidation(form) {
    getCheckedFields(form).forEach(function (field) {
        updateCounter(field);
        field.addEventListener('blur', function (event) {
            // Leaving the field to press Submit: the whole form is checked then. A
            // message shown now would move the button away from under the mouse.
            const isSubmitting = event.relatedTarget && event.relatedTarget.type === 'submit';
            if (!isSubmitting && field.value !== '' && field.getAttribute('aria-invalid') !== 'true') {
                checkField(field);
            }
        });
        field.addEventListener('input', function () {
            updateCounter(field);
            if (field.getAttribute('aria-invalid') === 'true') {
                checkField(field);
            }
        });
    });
}
