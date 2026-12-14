// js/toast.js
// Shows a short message at the bottom of the page, with an optional Undo button.

const TOAST_TIME_IN_MS = 7000;

const toastRegion = document.createElement('div');
toastRegion.className = 'toast-region';
toastRegion.setAttribute('role', 'status');
document.body.append(toastRegion);

let toastTimer = null;

function hideToast() {
    clearTimeout(toastTimer);
    toastRegion.replaceChildren();
}

// Something went wrong
function showErrorToast(message) {
    showToast(message, null, 'fa-triangle-exclamation');
}

// undoAction is a function to run when Undo is pressed. Leave it out for no button.
function showToast(message, undoAction, iconName) {
    const toast = document.createElement('div');
    toast.className = 'toast';

    const icon = document.createElement('i');
    icon.className = 'fa-solid ' + (iconName || 'fa-circle-check');
    icon.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = message;
    toast.append(icon, text);

    if (undoAction) {
        const undoButton = document.createElement('button');
        undoButton.type = 'button';
        undoButton.textContent = 'Undo';
        undoButton.addEventListener('click', function () {
            hideToast();
            undoAction();
        });
        toast.append(undoButton);
    }

    // Only one message at a time
    clearTimeout(toastTimer);
    toastRegion.replaceChildren(toast);
    toastTimer = setTimeout(hideToast, TOAST_TIME_IN_MS);
}
