<?php
declare(strict_types=1);

function api_config(): array
{
    $path = dirname(__DIR__) . '/config.php';
    if (!is_file($path)) {
        Response::error('API is not configured. Copy api/config.example.php to api/config.php and add the database details.', 503);
    }
    $config = require $path;
    if (!is_array($config) || empty($config['db']['name']) || !isset($config['db']['pass'])) {
        Response::error('api/config.php is missing database settings.', 503);
    }
    return $config;
}

function api_db(array $config): PDO
{
    $db = $config['db'];
    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=%s',
        $db['host'] ?? 'localhost',
        $db['name'],
        $db['charset'] ?? 'utf8mb4'
    );
    try {
        $pdo = new PDO($dsn, (string) $db['user'], (string) $db['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        $msg = !empty($config['debug']) ? $e->getMessage() : 'Could not connect to the database.';
        Response::error($msg, 503);
    }
    $pdo->exec("SET time_zone = '+00:00'");
    return $pdo;
}

function api_session(array $config): void
{
    $dir = dirname(__DIR__) . '/storage/sessions';
    if (!is_dir($dir) && !mkdir($dir, 0770, true) && !is_dir($dir)) {
        Response::error('Could not create the session directory.', 500);
    }
    session_save_path($dir);
    session_name($config['session_name'] ?? 'marqetise_session');
    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
    if (empty($_SESSION['csrf']) || !is_string($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
}

function request_path(): string
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $path = rawurldecode($path);
    foreach (['/api'] as $base) {
        if ($path === $base || str_starts_with($path, $base . '/')) {
            $path = substr($path, strlen($base)) ?: '/';
            break;
        }
    }
    $scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? ''));
    if ($scriptDir && $scriptDir !== '/' && $scriptDir !== '.' && ($path === $scriptDir || str_starts_with($path, $scriptDir . '/'))) {
        $path = substr($path, strlen($scriptDir)) ?: '/';
    }
    $path = '/' . trim($path, '/');
    if ($path === '/index.php') {
        $path = '/';
    }
    return $path;
}

function request_json(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    if (strlen($raw) > 12_000_000) {
        Response::error('Payload too large.', 413);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        Response::error('Body must be a JSON object.', 400);
    }
    return $data;
}

function field_string(array $body, string $key, int $max, bool $required = false): string
{
    $value = trim((string) ($body[$key] ?? ''));
    if ($required && $value === '') {
        Response::error($key . ' is required.', 422);
    }
    if (mb_strlen($value) > $max) {
        Response::error($key . ' is too long.', 422);
    }
    return $value;
}

function iso_from_sql(?string $value): ?string
{
    if ($value === null || $value === '') {
        return null;
    }
    $ts = strtotime($value . ' UTC');
    return $ts ? gmdate('c', $ts) : null;
}

function decode_json(mixed $value): mixed
{
    if ($value === null || $value === '') {
        return null;
    }
    if (is_array($value)) {
        return $value;
    }
    $decoded = json_decode((string) $value, true);
    return $decoded;
}

function flag(mixed $value): bool
{
    return (int) $value === 1;
}
