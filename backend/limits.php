<?php
// backend/limits.php
// Stops one sender from flooding the site with reports, claims or password guesses.

const REPORTS_PER_HOUR = 20;    // high, because a whole campus can share one address
const CLAIMS_PER_HOUR = 20;
const WRONG_LOGINS_ALLOWED = 10;
const WRONG_LOGIN_MINUTES = 15;

// Identifies the sender without saving their internet address: only a scrambled
// version is stored, made with a secret key.
function sender_hash(): string
{
    // On Vercel, the visitor's address is passed on in this header
    $address = getenv('VERCEL') ? ($_SERVER['HTTP_X_REAL_IP'] ?? '') : $_SERVER['REMOTE_ADDR'];
    return hash_hmac('sha256', $address, setting('HASH_KEY'));
}

// $table is always written in our own code, never taken from a request
function count_recent(string $table, int $minutes): int
{
    $sql = "SELECT COUNT(*) FROM $table WHERE sender_hash = ? AND created_at > NOW() - make_interval(mins => ?::int)";
    return (int) run_query($sql, [sender_hash(), $minutes])->fetchColumn();
}

function check_hourly_limit(string $table, int $maximum): void
{
    if (count_recent($table, 60) >= $maximum) {
        send_error(429, 'Too many were sent from your network in the last hour. Please try again later.');
    }
}
