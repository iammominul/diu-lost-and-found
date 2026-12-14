<?php
// backend/validation.php
// Checks reports and claims on the server. The forms check the same rules in
// the browser (js/form-validation.js), but browser checks can be skipped.

// The same keys as in js/campus-data.js
const ITEM_CATEGORIES = [
    'id-card', 'phone', 'electronics', 'laptop', 'calculator', 'wallet',
    'keys', 'bag', 'bottle', 'umbrella', 'books', 'other',
];
const ITEM_LOCATIONS = [
    'knowledge-tower', 'inspiration-building', 'ab-4', 'campus-store', 'library',
    'food-court', 'halls', 'playground', 'mosque', 'university-bus', 'other',
];

const MAX_PHOTO_BYTES = 400 * 1024;
const PHOTO_START = 'data:image/jpeg;base64,';

// Returns a text value without spaces around it and without control characters
function clean_text(array $input, string $name): string
{
    $value = $input[$name] ?? '';
    if (!is_string($value)) {
        return '';
    }
    return trim(preg_replace('/[^\P{C}\n\t]/u', '', str_replace("\r\n", "\n", $value)) ?? '');
}

// Returns a message when the text is too short or too long, otherwise null
function find_length_error(string $text, int $minimum, int $maximum): ?string
{
    $length = mb_strlen($text);
    if ($length < $minimum) {
        return "Use at least $minimum characters.";
    }
    return $length > $maximum ? "Use at most $maximum characters." : null;
}

function find_date_error(string $date_text): ?string
{
    $date = DateTime::createFromFormat('!Y-m-d', $date_text);
    if (!$date || $date->format('Y-m-d') !== $date_text) {
        return 'Choose a date.';
    }
    if ($date_text > date('Y-m-d')) {
        return "The date can't be in the future.";
    }
    return $date_text < '2000-01-01' ? 'Choose a more recent date.' : null;
}

// The photo arrives as text. It must really be a JPEG picture and not too large.
function find_photo_error(string $photo): ?string
{
    if ($photo === '') {
        return null;
    }
    $bytes = str_starts_with($photo, PHOTO_START)
        ? base64_decode(substr($photo, strlen(PHOTO_START)), true)
        : false;
    if ($bytes === false) {
        return 'Choose a JPG or PNG photo.';
    }
    if (strlen($bytes) > MAX_PHOTO_BYTES) {
        return 'This photo is too large. Choose a smaller one.';
    }
    $size = @getimagesizefromstring($bytes);
    return $size && $size[2] === IMAGETYPE_JPEG ? null : 'Choose a JPG or PNG photo.';
}

// Returns [$item, $errors]. $errors is empty when everything is fine.
function check_report(array $input): array
{
    $item = [
        'type' => clean_text($input, 'type'),
        'title' => clean_text($input, 'title'),
        'category' => clean_text($input, 'category'),
        'location' => clean_text($input, 'location'),
        'date' => clean_text($input, 'date'),
        'description' => clean_text($input, 'description'),
        'photo' => clean_text($input, 'photo'),
    ];

    $errors = [
        'type' => in_array($item['type'], ['lost', 'found'], true) ? null : 'Choose lost or found.',
        'title' => find_length_error($item['title'], 3, 60),
        'category' => in_array($item['category'], ITEM_CATEGORIES, true) ? null : 'Choose a category.',
        'location' => in_array($item['location'], ITEM_LOCATIONS, true) ? null : 'Choose a place.',
        'date' => find_date_error($item['date']),
        'description' => find_length_error($item['description'], 10, 300),
        'photo' => find_photo_error($item['photo']),
    ];
    return [$item, array_filter($errors)];
}

// DIU uses two formats: 000-00-00000 (or one digit less) and 000-000000-0000000.
// Returns the ID with its hyphens, or null when it fits neither format.
function format_student_id(string $text): ?string
{
    if (preg_match('/^(\d{3})-?(\d{2})-?(\d{4,5})$/', $text, $part)
        || preg_match('/^(\d{3})-?(\d{6})-?(\d{7})$/', $text, $part)) {
        return "$part[1]-$part[2]-$part[3]";
    }
    return null;
}

// Returns [$claim, $errors]
function check_claim(array $input): array
{
    $claim = [
        'name' => clean_text($input, 'name'),
        'studentId' => format_student_id(clean_text($input, 'studentId')),
        'proof' => clean_text($input, 'proof'),
    ];

    $errors = [
        'name' => find_length_error($claim['name'], 3, 60),
        'studentId' => $claim['studentId'] ? null : 'Enter the ID as on your card, like 000-00-00000 or 000-000000-0000000.',
        'proof' => find_length_error($claim['proof'], 10, 200),
    ];
    return [$claim, array_filter($errors)];
}

// Returns the number in a request, or stops when it is missing
function read_id(mixed $value): int
{
    $id = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 2147483647]]);
    if ($id === false) {
        send_error(404, 'This item is not in the listings.');
    }
    return $id;
}
