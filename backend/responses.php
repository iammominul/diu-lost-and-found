<?php
// backend/responses.php
// Reads requests from the pages and answers them. Everything is sent as JSON.

function send_json(int $status_code, array $data): never
{
    http_response_code($status_code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit();
}

// $field_errors maps a form field to its message, e.g. ['title' => 'Enter a name.']
function send_error(int $status_code, string $message, array $field_errors = []): never
{
    send_json($status_code, ['error' => $message, 'fieldErrors' => (object) $field_errors]);
}

// Stops with an error unless the request uses one of the allowed methods
function allow_methods(string ...$methods): string
{
    $method = $_SERVER['REQUEST_METHOD'];
    if (!in_array($method, $methods, true)) {
        header('Allow: ' . implode(', ', $methods));
        send_error(405, 'This address does not support that action.');
    }
    return $method;
}

// Returns the JSON sent by the page as an array. Requiring the JSON type also
// stops other websites: a browser does not let them send it without permission.
function read_json(): array
{
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        send_error(415, 'Send the data as JSON.');
    }
    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) {
        send_error(400, 'The data could not be read.');
    }
    return $data;
}

// A problem nobody expected: keep the details in the server log, not on the page
set_exception_handler(function (Throwable $error): void {
    error_log($error->getMessage() . ' in ' . $error->getFile() . ':' . $error->getLine());
    send_error(500, 'Something went wrong on the server. Please try again in a moment.');
});
