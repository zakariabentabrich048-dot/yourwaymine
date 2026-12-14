<?php

declare(strict_types=1);

final class AuthMiddleware
{
    // Retrieve the connected account, if it is still active.
    public static function current(PDO $pdo, bool $lock = false): ?array
    {
        if (empty($_SESSION['user_id'])) {
            return null;
        }

        $userId = (int) $_SESSION['user_id'];
        $userModel = new Utilisateur($pdo);
        $user = $userModel->byId($userId, $lock);

        if (!$user || $user['statut'] !== 'ACTIVE') {
            unset($_SESSION['user_id']);
            return null;
        }

        return $user;
    }

    public static function require(PDO $pdo, ?string $role = null, bool $lock = false): array
    {
        $user = self::current($pdo, $lock);

        if (!$user) {
            fail(401, 'Please log in.');
        }

        if ($role !== null && $user['role'] !== $role) {
            fail(403, 'Access denied.');
        }

        return $user;
    }

    public static function token(): string
    {
        if (!isset($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }

        return $_SESSION['csrf'];
    }

    public static function checkCsrf(): void
    {
        $receivedToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        $sessionToken = self::token();

        if (!hash_equals($sessionToken, $receivedToken)) {
            fail(403, 'Invalid security token. Refresh the page.');
        }
    }

    public static function login(int $userId): void
    {
        session_regenerate_id(true);

        $_SESSION = [
            'user_id' => $userId,
            'csrf' => bin2hex(random_bytes(32))
        ];
    }

    public static function logout(): void
    {
        session_regenerate_id(true);

        $_SESSION = [
            'csrf' => bin2hex(random_bytes(32))
        ];
    }
}
