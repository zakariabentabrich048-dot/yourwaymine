<?php

declare(strict_types=1);

final class Trajet
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    // Lock this row until the current transaction ends.
    public function locked(int $rideId): array
    {
        $sql = 'SELECT * FROM trajets WHERE id = ? FOR UPDATE';
        $ride = one($this->pdo, $sql, [$rideId]);

        if ($ride === null) {
            throw new ApiError(404, 'Ride not found.');
        }

        return $ride;
    }

    public function reserved(int $rideId): int
    {
        $sql = "SELECT COALESCE(SUM(nb_places), 0)
                FROM reservations
                WHERE trajet_id = ? AND statut = 'CONFIRMED'";

        $statement = query($this->pdo, $sql, [$rideId]);

        return (int) $statement->fetchColumn();
    }

    public static function future(array $ride): bool
    {
        $departureDate = new DateTimeImmutable($ride['date_depart']);
        $now = new DateTimeImmutable();

        return $departureDate > $now;
    }

    public static function present(array $ride): array
    {
        $capacity = (int) $ride['nb_places'];
        $reservedSeats = (int) ($ride['reserved'] ?? 0);

        return [
            'id' => (string) $ride['id'],
            'driverId' => (string) $ride['conducteur_id'],
            'establishmentId' => (string) $ride['etablissement_id'],
            'from' => $ride['depart'],
            'to' => $ride['destination'],
            'date' => substr($ride['date_depart'], 0, 10),
            'time' => substr($ride['date_depart'], 11, 5),
            'capacity' => $capacity,
            'notes' => $ride['notes'],
            'status' => $ride['statut'],
            'availableSeats' => $capacity - $reservedSeats
        ];
    }
}
