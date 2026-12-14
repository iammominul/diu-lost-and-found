// js/sample-data.js
// Made-up items shown on the first visit, so the pages are not empty.
// daysAgo keeps the dates recent whenever the site is opened for the first time.

const SAMPLE_ITEMS = [
    {
        type: 'found', title: 'Student ID card with green lanyard', category: 'id-card', location: 'food-court',
        daysAgo: 0, photo: 'id-card',
        description: 'Left on a table near the counter at lunch time. Tell the desk the name and department on the card.',
    },
    {
        type: 'lost', title: 'Scientific calculator', category: 'calculator', location: 'knowledge-tower',
        daysAgo: 1, photo: 'calculator', isMine: true,
        description: 'Dark grey, with a small scratch on the back cover. Probably left in a lab on the 5th floor.',
    },
    {
        type: 'found', title: 'White wireless earbuds', category: 'electronics', location: 'library',
        daysAgo: 1, photo: 'earbuds',
        description: 'Found in their case on a reading table. Tell the desk what is marked on the case.',
    },
    {
        type: 'lost', title: 'Black umbrella', category: 'umbrella', location: 'university-bus',
        daysAgo: 2, photo: 'umbrella',
        description: 'Long umbrella with a curved wooden handle. I left it under a seat on the afternoon bus.',
    },
    {
        type: 'lost', title: 'Brown leather wallet', category: 'wallet', location: 'food-court',
        daysAgo: 2,
        description: 'Has my library card and some cash inside. The stitching is loose on one side.',
    },
    {
        type: 'found', title: 'Purple backpack', category: 'bag', location: 'playground',
        daysAgo: 3, photo: 'backpack', isMine: true,
        description: 'Found beside the benches after a football match. There are books and a pencil case inside.',
    },
    {
        type: 'lost', title: 'Blue water bottle', category: 'bottle', location: 'ab-4',
        daysAgo: 3, photo: 'bottle',
        description: 'Metal bottle with a yellow band and a black cap.',
    },
    {
        type: 'found', title: 'Set of three keys', category: 'keys', location: 'mosque',
        daysAgo: 4,
        description: 'Found near the shoe racks. Tell the desk what is on the key ring.',
    },
    {
        type: 'lost', title: 'Data Structures notebook', category: 'books', location: 'inspiration-building',
        daysAgo: 5,
        description: 'Spiral notebook with a red cover and class notes from the whole semester.',
    },
    {
        type: 'found', title: 'Phone with a cracked screen guard', category: 'phone', location: 'campus-store',
        daysAgo: 6,
        description: 'Found at the entrance. Unlock it at the desk to show that it is yours.',
    },
    {
        type: 'lost', title: 'Laptop charger', category: 'electronics', location: 'library',
        daysAgo: 7,
        description: '65 W charger with a round pin. The cable is tied with a white strap.',
    },
    {
        type: 'found', title: 'Black USB drive', category: 'other', location: 'knowledge-tower',
        daysAgo: 8, isReturned: true,
        description: 'Left in a lab computer after class.',
    },
    {
        type: 'lost', title: 'Prescription glasses', category: 'other', location: 'halls',
        daysAgo: 10, isReturned: true,
        description: 'Thin black frame in a hard brown case.',
    },
    {
        type: 'found', title: 'English grammar book', category: 'books', location: 'university-bus',
        daysAgo: 12, isReturned: true,
        description: 'Found on a back seat. There is a name on the first page.',
    },
];

// Turns the list above into items in the same shape as reported ones
function createSampleItems() {
    return SAMPLE_ITEMS.map(function (sample, index) {
        return {
            id: 'sample-' + (index + 1),
            type: sample.type,
            status: sample.isReturned ? 'returned' : 'open',
            title: sample.title,
            category: sample.category,
            location: sample.location,
            date: dateTextDaysAgo(sample.daysAgo),
            description: sample.description,
            photo: sample.photo ? 'assets/img/items/' + sample.photo + '.svg' : '',
            isMine: Boolean(sample.isMine),
        };
    });
}
