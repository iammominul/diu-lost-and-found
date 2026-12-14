<?php
// backend/config.php
// Settings such as the database address. On the live site they are set in
// Vercel. On your own computer they come from a file named .env (see .env.example).

date_default_timezone_set('Asia/Dhaka');

// Reads lines like NAME=value. A setting that already exists is not replaced.
function load_settings_file(string $path): void
{
    if (!is_readable($path)) {
        return;
    }
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) {
            continue;
        }
        [$name, $value] = explode('=', $line, 2);
        if (getenv(trim($name)) === false) {
            putenv(trim($name) . '=' . trim($value, " \"'"));
        }
    }
}

// Returns a setting, or stops with an error that says which one is missing
function setting(string $name): string
{
    $value = getenv($name);
    if ($value === false || $value === '') {
        throw new RuntimeException("The setting $name is missing. Add it to the .env file.");
    }
    return $value;
}

load_settings_file(__DIR__ . '/../.env');
