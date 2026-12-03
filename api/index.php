<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');

require __DIR__ . '/src/Response.php';
require __DIR__ . '/src/bootstrap.php';
require __DIR__ . '/src/Auth.php';
require __DIR__ . '/src/ContentStore.php';
require __DIR__ . '/src/Bookings.php';
require __DIR__ . '/src/handlers.php';

$config = null;
set_exception_handler(static function (Throwable $e) use (&$config): void {
    $debug = is_array($config) && !empty($config['debug']);
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => $debug ? $e->getMessage() : 'Something went wrong.',
    ], JSON_UNESCAPED_UNICODE);
});

$config = api_config();
api_session($config);
$pdo = api_db($config);
handle_request($pdo, $config);
