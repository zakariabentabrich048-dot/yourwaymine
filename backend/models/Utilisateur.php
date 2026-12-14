<?php

declare(strict_types=1);

final class Utilisateur
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function byId(int $userId, bool $lock = false): ?array
    {
        $sql = 'SELECT * FROM utilisateurs WHERE id = ?';

        if ($lock) {
            $sql .= ' FOR UPDATE';
        }

        return one($this->pdo, $sql, [$userId]);
    }

    public function byEmail(string $email): ?array
    {
        $sql = 'SELECT * FROM utilisateurs WHERE email = ?';

        return one($this->pdo, $sql, [$email]);
    }

    public function create(string $nom, string $email, string $password, int $etablissement): int
    {
        $school = one($this->pdo, 'SELECT id FROM etablissements WHERE id = ?', [$etablissement]);

        if (!$school) {
            fail(422, 'Choose a valid establishment.');
        }

        try {
            $passwordHash = password_hash($password, PASSWORD_DEFAULT);

            $sql = 'INSERT INTO utilisateurs (nom, email, mot_de_passe, etablissement_id)
                    VALUES (?, ?, ?, ?)';

            query($this->pdo, $sql, [$nom, $email, $passwordHash, $etablissement]);
        } catch (PDOException $error) {
            if (($error->errorInfo[1] ?? 0) === 1062) {
                fail(409, 'Email is already registered.');
            }

            throw $error;
        }

        return (int) $this->pdo->lastInsertId();
    }

    // Password hashes are never included in an API response.
    public static function present(array $user, bool $private = false): array
    {
        $establishmentId = null;

        if ($user['etablissement_id'] !== null) {
            $establishmentId = (string) $user['etablissement_id'];
        }

        $result = [
            'id' => (string) $user['id'],
            'name' => $user['nom'],
            'establishmentId' => $establishmentId,
            'role' => $user['role'],
            'status' => $user['statut']
        ];

        if ($private) {
            $result['email'] = $user['email'];
            $result['phone'] = $user['telephone'];
        }

        return $result;
    }
}
