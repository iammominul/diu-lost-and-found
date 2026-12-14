<?php
// api/claims.php
// POST  a claim for a found item: {itemId, name, studentId, proof}
// Claims can be sent here but never read. Only the admin can see them.

require_once __DIR__ . '/../backend/start.php';

allow_methods('POST');
$input = read_json();
[$claim, $errors] = check_claim($input);
if ($errors) {
    send_error(422, 'Please check the form.', $errors);
}

$item_id = read_id($input['itemId'] ?? null);
$can_be_claimed = run_query(
    "SELECT 1 FROM items WHERE id = ? AND type = 'found' AND status = 'open' AND NOT is_hidden",
    [$item_id]
)->fetchColumn();
if (!$can_be_claimed) {
    send_error(409, 'This item can no longer be claimed.');
}
check_hourly_limit('claims', CLAIMS_PER_HOUR);

// The database allows one claim per student ID and item. A second one adds nothing.
$claim_id = run_query(
    'INSERT INTO claims (item_id, name, student_id, proof, sender_hash) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (item_id, student_id) DO NOTHING RETURNING id',
    [$item_id, $claim['name'], $claim['studentId'], $claim['proof'], sender_hash()]
)->fetchColumn();
if ($claim_id === false) {
    send_error(409, 'Please check the form.', ['studentId' => 'This student ID has already claimed this item.']);
}

send_json(201, ['number' => claim_number($claim_id), 'studentId' => $claim['studentId'], 'date' => date('Y-m-d')]);
