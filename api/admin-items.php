<?php
// api/admin-items.php  (admin only)
// GET     all items, also the hidden ones, with the number of claims
// PATCH   change one item: {id, status: "open" or "returned"} or {id, isHidden: true or false}
// DELETE  delete one item and its claims: {id}

require_once __DIR__ . '/../backend/start.php';

$method = allow_methods('GET', 'PATCH', 'DELETE');
require_admin();

if ($method === 'GET') {
    $rows = run_query(
        'SELECT ' . ITEM_COLUMNS . ', (SELECT COUNT(*) FROM claims WHERE claims.item_id = items.id) AS claim_count
         FROM items ORDER BY items.id DESC'
    )->fetchAll();
    $items = array_map(function (array $row): array {
        return to_public_item($row) + ['isHidden' => $row['is_hidden'], 'claimCount' => (int) $row['claim_count']];
    }, $rows);
    send_json(200, ['items' => $items]);
}

$input = read_json();
$id = read_id($input['id'] ?? null);

if ($method === 'DELETE') {
    $changed = run_query('DELETE FROM items WHERE id = ?', [$id]);
} elseif (in_array($input['status'] ?? null, ['open', 'returned'], true)) {
    $changed = run_query('UPDATE items SET status = ? WHERE id = ?', [$input['status'], $id]);
} elseif (is_bool($input['isHidden'] ?? null)) {
    $changed = run_query('UPDATE items SET is_hidden = ? WHERE id = ?', [$input['isHidden'] ? 'true' : 'false', $id]);
} else {
    send_error(422, 'That change is not possible.');
}

if ($changed->rowCount() === 0) {
    send_error(404, 'This item no longer exists.');
}
send_json(200, ['ok' => true]);
