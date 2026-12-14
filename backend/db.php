<?php
// backend/db.php
// Connects to PostgreSQL with PDO. DATABASE_URL is the address Neon shows:
// postgresql://user:password@ep-example-pooler.region.aws.neon.tech/neondb?sslmode=require

require_once __DIR__ . '/config.php';

// Returns the connection. It is opened on the first call and reused after that.
function db(): PDO
{
    static $connection = null;
    if ($connection === null) {
        $connection = open_connection(setting('DATABASE_URL'));
    }
    return $connection;
}

function open_connection(string $address): PDO
{
    $parts = parse_url($address);
    if ($parts === false || empty($parts['host'])) {
        throw new RuntimeException('DATABASE_URL is not a valid database address.');
    }

    $options = [
        'host' => $parts['host'],
        'port' => $parts['port'] ?? 5432,
        'dbname' => ltrim($parts['path'] ?? '', '/'),
    ];
    parse_str($parts['query'] ?? '', $extra_options);
    // XAMPP's PostgreSQL library is too old to know this option
    unset($extra_options['channel_binding']);
    $options += $extra_options;

    // The same older library can't tell Neon which database it wants, so name it here
    if (preg_match('/^(ep-[a-z0-9-]+?)(-pooler)?\..*neon\.tech$/', $parts['host'], $match)) {
        $options['options'] = "'endpoint=" . $match[1] . "'";
    }

    $dsn = 'pgsql:';
    foreach ($options as $name => $value) {
        $dsn .= "$name=$value;";
    }

    return new PDO($dsn, urldecode($parts['user'] ?? ''), urldecode($parts['pass'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        // Neon shares connections between visitors, which needs this setting
        PDO::ATTR_EMULATE_PREPARES => true,
    ]);
}

// Runs one SQL command. Values are always passed separately and never joined
// into the SQL text, so nobody can change the command (SQL injection).
function run_query(string $sql, array $values = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($values);
    return $statement;
}
