<?php
// api/photo.php
// GET ?id=7  the photo of one item. Photos of hidden items are only for the admin.

require_once __DIR__ . '/../backend/start.php';

allow_methods('GET');
$row = run_query('SELECT photo, is_hidden FROM items WHERE id = ?', [read_id($_GET['id'] ?? null)])->fetch();

if (!$row || !str_starts_with($row['photo'], PHOTO_START) || ($row['is_hidden'] && current_admin() === null)) {
    send_error(404, 'This photo does not exist.');
}

header('Content-Type: image/jpeg');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: private, max-age=300');
echo base64_decode(substr($row['photo'], strlen(PHOTO_START)));
