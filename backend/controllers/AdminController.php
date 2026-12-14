<?php

declare(strict_types=1);

final class AdminController
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    // Activate or suspend a member account.
    public function status(int $userId, array $data): void
    {
        transaction($this->pdo, function () use ($userId, $data) {
            AuthMiddleware::require($this->pdo, 'ADMIN', true);

            $userModel = new Utilisateur($this->pdo);
            $user = $userModel->byId($userId, true);

            if (!$user || $user['role'] !== 'MEMBER') {
                fail(404, 'Member not found.');
            }

            $status = $data['status'] ?? null;

            if (!in_array($status, ['ACTIVE', 'SUSPENDED'], true)) {
                fail(422, 'Invalid status.');
            }

            $sql = 'UPDATE utilisateurs SET statut = ? WHERE id = ?';
            query($this->pdo, $sql, [$status, $userId]);
        });
    }

    public function establishment(array $data): void
    {
        transaction($this->pdo, function () use ($data) {
            AuthMiddleware::require($this->pdo, 'ADMIN', true);

            $name = strField($data, 'name', 120);
            $address = strField($data, 'address', 180);

            $sql = 'INSERT INTO etablissements (nom, adresse) VALUES (?, ?)';
            query($this->pdo, $sql, [$name, $address]);
        });
    }

    // Moderate the review without deleting its database record.
    public function removeReview(int $reviewId): void
    {
        transaction($this->pdo, function () use ($reviewId) {
            AuthMiddleware::require($this->pdo, 'ADMIN', true);

            $review = one($this->pdo, 'SELECT id FROM avis WHERE id = ?', [$reviewId]);

            if (!$review) {
                fail(404, 'Review not found.');
            }

            $sql = 'UPDATE avis SET modere = TRUE WHERE id = ?';
            query($this->pdo, $sql, [$reviewId]);
        });
    }
}
