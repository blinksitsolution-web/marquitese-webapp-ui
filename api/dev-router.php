<?php
// Local only: php -S 127.0.0.1:8099 -t api api/dev-router.php
// Apache on the host uses .htaccess instead of this file.
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
$local = __DIR__ . $uri;
if ($uri !== '/' && is_file($local)) {
    return false;
}
require __DIR__ . '/index.php';
