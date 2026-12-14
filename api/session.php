<?php
// api/session.php
// GET     who is logged in: {"admin": "username"} or {"admin": null}
// POST    log in: {username, password}
// DELETE  log out

require_once __DIR__ . '/../backend/start.php';

$method = allow_methods('GET', 'POST', 'DELETE');

if ($method === 'GET') {
    send_json(200, ['admin' => current_admin()]);
}

if ($method === 'DELETE') {
    if (current_admin() !== null) {
        $_SESSION = [];
        session_destroy();
    }
    send_json(200, ['admin' => null]);
}

$input = read_json();
$username = clean_text($input, 'username');
$password = is_string($input['password'] ?? null) ? $input['password'] : '';

if (count_recent('login_attempts', WRONG_LOGIN_MINUTES) >= WRONG_LOGINS_ALLOWED) {
    send_error(429, 'Too many wrong passwords. Please wait 15 minutes and try again.');
}

$admin = run_query('SELECT username, password_hash FROM admins WHERE LOWER(username) = LOWER(?)', [$username])->fetch();

// Passwords are stored as hashes. For an unknown username a made-up hash is
// checked, so both cases take equally long and give the same message.
$unknown_user_hash = '$2y$10$abcdefghijklmnopqrstuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu';
if (!password_verify($password, $admin['password_hash'] ?? $unknown_user_hash) || !$admin) {
    run_query('INSERT INTO login_attempts (sender_hash) VALUES (?)', [sender_hash()]);
    send_error(401, 'The username or password is incorrect.');
}

run_query("DELETE FROM login_attempts WHERE sender_hash = ? OR created_at < NOW() - INTERVAL '1 day'", [sender_hash()]);
start_session();
session_regenerate_id(true);  // a new ID, in case someone else knew the old one
$_SESSION['admin'] = $admin['username'];
send_json(200, ['admin' => $admin['username']]);
