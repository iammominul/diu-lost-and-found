<?php
// api/admin-claims.php  (admin only)
// GET  all claims, newest first, with the item each one is for

require_once __DIR__ . '/../backend/start.php';

allow_methods('GET');
require_admin();

$rows = run_query(
    "SELECT claims.id, claims.item_id, claims.name, claims.student_id, claims.proof,
            to_char(claims.created_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS claim_date,
            items.title, items.status
     FROM claims JOIN items ON items.id = claims.item_id
     ORDER BY claims.id DESC"
)->fetchAll();

$claims = array_map(function (array $row): array {
    return [
        'number' => claim_number($row['id']),
        'itemId' => (string) $row['item_id'],
        'itemTitle' => $row['title'],
        'itemStatus' => $row['status'],
        'name' => $row['name'],
        'studentId' => $row['student_id'],
        'proof' => $row['proof'],
        'date' => $row['claim_date'],
    ];
}, $rows);

send_json(200, ['claims' => $claims]);
