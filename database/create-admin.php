<?php
// database/create-admin.php
// Adds an admin, or gives an existing admin a new password.
//
//   C:\xampp\php\php.exe -d extension=pdo_pgsql database/create-admin.php
//
// To use another settings file than .env, add its name at the end.

if (PHP_SAPI !== 'cli') {
    exit();
}

require_once __DIR__ . '/../backend/config.php';
if (isset($argv[1])) {
    putenv('DATABASE_URL');
    load_settings_file($argv[1]);
}
require_once __DIR__ . '/../backend/db.php';

function ask(string $question): string
{
    echo $question;
    return trim((string) fgets(STDIN));
}

$username = ask('Username (3 to 30 letters or digits): ');
if (!preg_match('/^[A-Za-z0-9]{3,30}$/', $username)) {
    exit("Use 3 to 30 letters or digits for the username. Nothing was changed.\n");
}

$password = ask('Password (at least 10 characters): ');
if (strlen($password) < 10 || strlen($password) > 72) {
    exit("Use 10 to 72 characters for the password. Nothing was changed.\n");
}

// Only a hash is saved. The password itself can't be read back from it.
run_query(
    'INSERT INTO admins (username, password_hash) VALUES (?, ?)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash',
    [strtolower($username), password_hash($password, PASSWORD_DEFAULT)]
);
// Anyone who is still logged in has to log in again
run_query('DELETE FROM sessions');
echo "\nThe admin \"" . strtolower($username) . "\" can log in now.\n";
