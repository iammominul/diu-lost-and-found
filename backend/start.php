<?php
// backend/start.php
// Loaded first by every file in api/.

ini_set('display_errors', '0');

require_once __DIR__ . '/responses.php';
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/validation.php';
require_once __DIR__ . '/limits.php';
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/items.php';
