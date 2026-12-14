<?php
// database/setup.php
// Creates the tables and the admin login and, when there are no items yet, adds
// the sample items.
// Run it once for a new database. Running it again changes nothing.
//
//   C:\xampp\php\php.exe -d extension=pdo_pgsql database/setup.php
//
// To use another settings file than .env, add its name at the end.

if (PHP_SAPI !== 'cli') {
    exit();
}

require_once __DIR__ . '/../backend/config.php';
if (isset($argv[1])) {
    // Start without the values from .env, then read the chosen file
    putenv('DATABASE_URL');
    load_settings_file($argv[1]);
}
require_once __DIR__ . '/../backend/db.php';

db()->exec(file_get_contents(__DIR__ . '/schema.sql'));
echo "The tables are ready.\n";

// The login shown on the login page, for presenting the project. For real use,
// change the password with create-admin.php and remove the note from admin-login.html.
run_query(
    'INSERT INTO admins (username, password_hash) VALUES (?, ?) ON CONFLICT (username) DO NOTHING',
    ['admin', password_hash('test12345', PASSWORD_DEFAULT)]
);

if (run_query('SELECT COUNT(*) FROM items')->fetchColumn() > 0) {
    echo "There are items already, so no sample items were added.\n";
    exit();
}

$samples = require __DIR__ . '/sample-items.php';
// The oldest first, so the newest item gets the highest number
foreach (array_reverse($samples) as $sample) {
    run_query(
        'INSERT INTO items (type, status, title, category, location, event_date, description, photo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
            $sample['type'],
            $sample['status'] ?? 'open',
            $sample['title'],
            $sample['category'],
            $sample['location'],
            date('Y-m-d', strtotime('-' . $sample['days_ago'] . ' days')),
            $sample['description'],
            isset($sample['picture']) ? 'assets/img/items/' . $sample['picture'] . '.svg' : '',
        ]
    );
}
echo count($samples) . " sample items were added.\n";
