// js/loading.js
// Shows "Loading..." while a page waits for the server. When that fails, it
// shows what went wrong and a button to try again.

const loadMessage = document.getElementById('load-message');

// Fills a message box: an icon, a title, a text and, if given, a button.
// The same box is used for loading, for problems and for empty lists.
function fillState(box, iconClass, title, text, button) {
    const icon = document.createElement('i');
    icon.className = 'fa-solid ' + iconClass;
    icon.setAttribute('aria-hidden', 'true');

    const titleLine = document.createElement('p');
    titleLine.className = 'state-title';
    titleLine.textContent = title;

    const textLine = document.createElement('p');
    textLine.textContent = text;

    box.replaceChildren(icon, titleLine);
    if (text) {
        box.append(textLine);
    }
    if (button) {
        box.append(button);
    }
    box.hidden = false;
}

function createStateButton(text, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button';
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
}

// loadPage is the function that gets the data and fills in the page
async function runWithMessage(loadPage) {
    fillState(loadMessage, 'fa-spinner state-spinner', 'Loading...', '');
    try {
        await loadPage();
        loadMessage.hidden = true;
    } catch (error) {
        const isRequestError = error instanceof RequestError;
        fillState(
            loadMessage,
            'fa-triangle-exclamation',
            'This page could not be loaded',
            isRequestError ? error.message : 'Something went wrong on this page.',
            createStateButton('Try again', function () { runWithMessage(loadPage); })
        );
        if (!isRequestError) {
            console.error(error);
        }
    }
}
