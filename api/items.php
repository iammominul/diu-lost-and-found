<?php
// api/items.php
// GET   all items visitors may see, newest first
// POST  a new report: {type, title, category, location, date, description, photo}

require_once __DIR__ . '/../backend/start.php';

if (allow_methods('GET', 'POST') === 'GET') {
    $rows = run_query(
        'SELECT ' . ITEM_COLUMNS . ' FROM items WHERE NOT is_hidden ORDER BY event_date DESC, id DESC'
    )->fetchAll();
    send_json(200, ['items' => array_map('to_public_item', $rows)]);
}

[$item, $errors] = check_report(read_json());
if ($errors) {
    send_error(422, 'Please check the form.', $errors);
}
check_hourly_limit('items', REPORTS_PER_HOUR);

$id = run_query(
    'INSERT INTO items (type, title, category, location, event_date, description, photo, sender_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id',
    [
        $item['type'], $item['title'], $item['category'], $item['location'],
        $item['date'], $item['description'], $item['photo'], sender_hash(),
    ]
)->fetchColumn();

send_json(201, ['id' => (string) $id]);
