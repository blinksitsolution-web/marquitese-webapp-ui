<?php
declare(strict_types=1);

final class Auth
{
    public static function checkCsrf(): void
    {
        $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        $known = $_SESSION['csrf'] ?? '';
        if (!is_string($sent) || $sent === '' || !is_string($known) || !hash_equals($known, $sent)) {
            Response::error('Missing or invalid CSRF token. Request one from GET /auth/csrf.', 403);
        }
    }

    public static function user(PDO $pdo): ?array
    {
        $id = $_SESSION['uid'] ?? null;
        if (!$id) {
            return null;
        }
        $stmt = $pdo->prepare(
            'SELECT u.id, u.name, u.email, u.status, u.is_demo, u.last_login_at, r.name AS role, r.permissions
             FROM admin_users u JOIN roles r ON r.id = u.role_id WHERE u.id = ? LIMIT 1'
        );
        $stmt->execute([(int) $id]);
        $row = $stmt->fetch();
        if (!$row || $row['status'] === 'Disabled') {
            return null;
        }
        return self::shape($row, (int) $row['id']);
    }

    public static function requireUser(PDO $pdo): array
    {
        $user = self::user($pdo);
        if (!$user) {
            Response::error('Sign in required.', 401);
        }
        if ($user['status'] === 'Invited') {
            Response::error('This account has not been activated.', 403);
        }
        return $user;
    }

    public static function requireRead(PDO $pdo, string $perm): array
    {
        $user = self::requireUser($pdo);
        if (!in_array($perm, $user['perms'], true)) {
            Response::error('You do not have permission to do that.', 403);
        }
        return $user;
    }

    public static function requirePerm(PDO $pdo, string $perm): array
    {
        $user = self::requireRead($pdo, $perm);
        if ($user['role'] === 'Viewer') {
            Response::error('This role is read-only.', 403);
        }
        return $user;
    }

    public static function shape(array $row, ?int $youId = null): array
    {
        $perms = decode_json($row['permissions'] ?? '[]');
        if (!is_array($perms)) {
            $perms = [];
        }
        return [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'email' => $row['email'],
            'role' => $row['role'],
            'status' => $row['status'],
            'perms' => array_values($perms),
            'demo' => flag($row['is_demo'] ?? 0),
            'last' => iso_from_sql($row['last_login_at'] ?? null) ?? '',
            'you' => $youId !== null && (int) $row['id'] === $youId,
        ];
    }

    public static function login(PDO $pdo, string $email, string $password): array
    {
        $window = 900;
        $now = time();
        $attempts = $_SESSION['login_attempts'] ?? [];
        if (!is_array($attempts)) {
            $attempts = [];
        }
        $attempts = array_values(array_filter($attempts, static fn ($t) => is_int($t) && $t > $now - $window));
        if (count($attempts) >= 8) {
            Response::error('Too many sign-in attempts. Wait a few minutes and try again.', 429);
        }

        $stmt = $pdo->prepare(
            'SELECT u.id, u.name, u.email, u.password_hash, u.status, u.is_demo, u.last_login_at, r.name AS role, r.permissions
             FROM admin_users u JOIN roles r ON r.id = u.role_id WHERE LOWER(u.email) = ? LIMIT 1'
        );
        $stmt->execute([mb_strtolower(trim($email))]);
        $row = $stmt->fetch();
        $hash = is_array($row) ? (string) $row['password_hash'] : '';
        $ok = $hash !== '' && $hash !== '!' && password_verify($password, $hash);
        if (!$ok || !$row || $row['status'] === 'Disabled') {
            $attempts[] = $now;
            $_SESSION['login_attempts'] = $attempts;
            Response::error('Those details were not recognised.', 401);
        }
        if ($row['status'] === 'Invited') {
            Response::error('This account has not been activated.', 403);
        }
        session_regenerate_id(true);
        $_SESSION['uid'] = (int) $row['id'];
        $_SESSION['login_attempts'] = [];
        if (empty($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }
        $pdo->prepare('UPDATE admin_users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?')->execute([(int) $row['id']]);
        $row['last_login_at'] = gmdate('Y-m-d H:i:s');
        return self::shape($row, (int) $row['id']);
    }

    public static function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'] ?? '', (bool) $p['secure'], (bool) $p['httponly']);
        }
        session_destroy();
    }
}
