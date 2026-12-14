<?php
// backend/items.php
// Turns database rows into the items the pages use.

// A reported photo is fetched from its own address when its card is shown,
// so the list stays small. Sample items use a picture from assets/.
const ITEM_COLUMNS = "items.id, items.type, items.status, items.title, items.category, items.location,
    items.event_date, items.description, items.is_hidden,
    CASE WHEN items.photo LIKE 'data:%' THEN 'api/photo.php?id=' || items.id ELSE items.photo END AS photo";

// Only what every visitor may see
function to_public_item(array $row): array
{
    return [
        'id' => (string) $row['id'],
        'type' => $row['type'],
        'status' => $row['status'],
        'title' => $row['title'],
        'category' => $row['category'],
        'location' => $row['location'],
        'date' => $row['event_date'],
        'description' => $row['description'],
        'photo' => $row['photo'],
    ];
}

// LF-0001, LF-0002, ...
function claim_number(int $claim_id): string
{
    return 'LF-' . str_pad((string) $claim_id, 4, '0', STR_PAD_LEFT);
}
