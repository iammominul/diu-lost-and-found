<?php
// backend/session.php
// Remembers that the admin is logged in. The browser keeps a cookie with a
// random ID, and the data for that ID is kept in the database, because on
// Vercel each request may run on a different server.

const SESSION_COOKIE = 'lost_found_admin';
const SESSION_HOURS = 8;

class DatabaseSessionHandler implements SessionHandlerInterface
{
    public function open(string $path, string $name): bool
    {
        return true;
    }

    public function close(): bool
    {
        return true;
    }

    public function read(string $id): string|false
    {
        $oldest = time() - SESSION_HOURS * 3600;
        $data = run_query('SELECT data FROM sessions WHERE id = ? AND last_activity > ?', [$id, $oldest])->fetchColumn();
        return $data === false ? '' : $data;
    }

    public function write(string $id, string $data): bool
    {
        if ($data === '') {
            return $this->destroy($id);
        }
        run_query(
            'INSERT INTO sessions (id, data, last_activity) VALUES (?, ?, ?)
             ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, last_activity = EXCLUDED.last_activity',
            [$id, $data, time()]
        );
        return true;
    }

    public function destroy(string $id): bool
    {
        run_query('DELETE FROM sessions WHERE id = ?', [$id]);
        return true;
    }

    public function gc(int $max_lifetime): int|false
    {
        return run_query('DELETE FROM sessions WHERE last_activity < ?', [time() - $max_lifetime])->rowCount();
    }
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    ini_set('session.gc_maxlifetime', (string) (SESSION_HOURS * 3600));
    session_name(SESSION_COOKIE);
    session_set_save_handler(new DatabaseSessionHandler(), true);
    session_set_cookie_params([
        'path' => '/',
        'secure' => getenv('VERCEL') !== false,  // only over HTTPS on the live site
        'httponly' => true,                      // JavaScript can't read the cookie
        'samesite' => 'Strict',                  // other websites can't use it
    ]);
    session_start();
}

// Returns the username of the logged-in admin, or null for a visitor
function current_admin(): ?string
{
    if (empty($_COOKIE[SESSION_COOKIE])) {
        return null;
    }
    start_session();
    return $_SESSION['admin'] ?? null;
}

// Every admin address calls this first
function require_admin(): void
{
    if (current_admin() === null) {
        send_error(401, 'Please log in as an admin.');
    }
}
