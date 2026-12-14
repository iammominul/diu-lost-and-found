// js/loading.js
// Shows "Loading..." while a page waits for the server. When that fails, it
// shows what went wrong and a button to try again.

const loadMessage = document.getElementById('load-message');

// loadPage is the function that gets the data and fills in the page
async function runWithMessage(loadPage) {
    loadMessage.textContent = 'Loading...';
    loadMessage.hidden = false;
    try {
        await loadPage();
        loadMessage.hidden = true;
    } catch (error) {
        const retryButton = document.createElement('button');
        retryButton.type = 'button';
        retryButton.className = 'button';
        retryButton.textContent = 'Try again';
        retryButton.addEventListener('click', function () { runWithMessage(loadPage); });

        loadMessage.textContent = error instanceof RequestError
            ? error.message
            : 'Something went wrong on this page.';
        loadMessage.append(retryButton);
        if (!(error instanceof RequestError)) {
            console.error(error);
        }
    }
}
