<?php

declare(strict_types=1);

final class AuthController
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    // Create an account and start the user's session.
    public function register(array $data): void
    {
        $email = strtolower(strField($data, 'email', 254));

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            fail(422, 'Enter a valid email.');
        }

        $userModel = new Utilisateur($this->pdo);

        $userId = $userModel->create(
            strField($data, 'name', 80),
            $email,
            passwordInput($data),
            id($data['establishmentId'] ?? null)
        );

        AuthMiddleware::login($userId);
    }

    public function login(array $data): void
    {
        $email = strtolower(strField($data, 'email', 254));
        $password = $data['password'] ?? '';

        if (!is_string($password) || strlen($password) > 72) {
            fail(401, 'Incorrect email or password.');
        }

        $userModel = new Utilisateur($this->pdo);
        $user = $userModel->byEmail($email);

        if (!$user || !password_verify($password, $user['mot_de_passe']) || $user['statut'] !== 'ACTIVE') {
            fail(401, 'Incorrect credentials or unavailable account.');
        }

        AuthMiddleware::login((int) $user['id']);
    }

    public function profile(array $data): void
    {
        transaction($this->pdo, function () use ($data) {
            $user = AuthMiddleware::require($this->pdo, 'MEMBER', true);
            $name = strField($data, 'name', 80);
            $phone = strField($data, 'phone', 25, false);

            $sql = 'UPDATE utilisateurs SET nom = ?, telephone = ? WHERE id = ?';
            query($this->pdo, $sql, [$name, $phone, $user['id']]);
        });
    }
}
