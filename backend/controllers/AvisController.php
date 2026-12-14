<?php

declare(strict_types=1);

final class AvisController
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function create(array $data): void
    {
        transaction($this->pdo, function () use ($data) {
            $user = AuthMiddleware::require($this->pdo, 'MEMBER', true);
            $reservationId = id($data['reservationId'] ?? null);

            // Only the passenger of a completed ride can submit a review.
            $sql = 'SELECT b.*, r.statut AS ride_status
                    FROM reservations b
                    JOIN trajets r ON r.id = b.trajet_id
                    WHERE b.id = ? AND b.passager_id = ?';

            $reservation = one($this->pdo, $sql, [$reservationId, $user['id']]);

            if (!$reservation || $reservation['statut'] !== 'COMPLETED' || $reservation['ride_status'] !== 'COMPLETED') {
                fail(403, 'Only completed passenger journeys can be reviewed.');
            }

            $existingReview = one(
                $this->pdo,
                'SELECT id FROM avis WHERE reservation_id = ?',
                [$reservationId]
            );

            if ($existingReview) {
                fail(409, 'You already reviewed this reservation.');
            }

            $score = integer($data['score'] ?? null, 1, 5);
            $comment = strField($data, 'comment', 500, false);

            $sql = 'INSERT INTO avis (reservation_id, note, commentaire) VALUES (?, ?, ?)';
            query($this->pdo, $sql, [$reservationId, $score, $comment]);
        });
    }
}
