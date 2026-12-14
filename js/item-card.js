// js/item-card.js
// Builds the card for one item. Used on the Home, Item Listings and Claim Item pages.
// Text typed by people is added with textContent, so it can never run as code.

const STATUS_BADGES = {
    lost: { label: 'Lost', icon: 'fa-circle-question' },
    found: { label: 'Found', icon: 'fa-box-open' },
    returned: { label: 'Returned', icon: 'fa-circle-check' },
};

// Creates an element with a class and, if given, some text
function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    element.className = className;
    if (text) {
        element.textContent = text;
    }
    return element;
}

function createIcon(iconName) {
    const icon = createElement('i', 'fa-solid ' + iconName);
    icon.setAttribute('aria-hidden', 'true');
    return icon;
}

function createStatusBadge(item) {
    const status = getDisplayStatus(item);
    const badge = createElement('span', 'badge badge--' + status);
    badge.append(createIcon(STATUS_BADGES[status].icon), STATUS_BADGES[status].label);
    return badge;
}

// The photo when there is one, otherwise a large category icon
function createItemPicture(item) {
    const picture = createElement('div', 'item-picture');
    if (item.photo) {
        const image = document.createElement('img');
        image.loading = 'lazy';     // only when it comes near the screen
        image.src = item.photo;
        image.alt = '';
        picture.append(image);
    } else {
        picture.append(createIcon(CATEGORIES[item.category].icon));
    }
    return picture;
}

// One line with an icon, such as the place or the date
function createFact(iconName, text) {
    const fact = createElement('p', 'item-fact');
    fact.append(createIcon(iconName), text);
    return fact;
}

// headingTag is the heading level that fits the page, such as 'h2'
function createItemCard(item, headingTag) {
    const card = createElement('li', 'item-card');
    card.dataset.itemId = item.id;

    const title = createElement(headingTag, 'item-title');
    const link = createElement('a', '', item.title);
    link.href = 'items.html?item=' + encodeURIComponent(item.id);
    title.append(link);

    const body = createElement('div', 'item-body');
    body.append(
        createStatusBadge(item),
        title,
        createFact('fa-location-dot', LOCATIONS[item.location].label),
        createFact('fa-calendar-day', describeDaysAgo(item.date))
    );

    card.append(createItemPicture(item), body);
    return card;
}
