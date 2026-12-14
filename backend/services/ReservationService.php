<?php

declare(strict_types=1);

final class ReservationService
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function book(array $data): void
    {
        transaction($this->pdo, function () use ($data) {
            $user = AuthMiddleware::require($this->pdo, 'MEMBER', true);
            $rideId = id($data['rideId'] ?? null);
            $seats = integer($data['seats'] ?? null, 1, 8);

            // Lock the ride before checking or changing seat availability.
            $rideModel = new Trajet($this->pdo);
            $ride = $rideModel->locked($rideId);

            $userModel = new Utilisateur($this->pdo);
            $driver = $userModel->byId((int) $ride['conducteur_id'], true);

            if ($ride['statut'] !== 'OPEN' || !Trajet::future($ride) || $driver['statut'] !== 'ACTIVE') {
                fail(409, 'Ride is unavailable.');
            }

            // Preserve the original rule: booking requires the same establishment.
            if ($ride['conducteur_id'] == $user['id'] || $ride['etablissement_id'] != $user['etablissement_id']) {
                fail(403, 'You cannot reserve this ride.');
            }

            $sql = "SELECT id FROM reservations
                    WHERE trajet_id = ? AND passager_id = ? AND statut = 'CONFIRMED'";

            $existingReservation = one($this->pdo, $sql, [$rideId, $user['id']]);

            if ($existingReservation) {
                fail(409, 'You already have an active reservation.');
            }

            $availableSeats = (int) $ride['nb_places'] - $rideModel->reserved($rideId);

            if ($seats > $availableSeats) {
                fail(409, 'Not enough seats available.');
            }

            $sql = 'INSERT INTO reservations (trajet_id, passager_id, nb_places) VALUES (?, ?, ?)';
            query($this->pdo, $sql, [$rideId, $user['id'], $seats]);
        });
    }

    public function cancel(int $reservationId): void
    {
        transaction($this->pdo, function () use ($reservationId) {
            $user = AuthMiddleware::require($this->pdo, 'MEMBER', true);

            $sql = 'SELECT * FROM reservations WHERE id = ? AND passager_id = ?';
            $reservation = one($this->pdo, $sql, [$reservationId, $user['id']]);

            if (!$reservation) {
                fail(404, 'Reservation not found.');
            }

            $rideModel = new Trajet($this->pdo);
            $ride = $rideModel->locked((int) $reservation['trajet_id']);

            // Read the reservation again while holding the database locks.
            $sql = 'SELECT * FROM reservations WHERE id = ? FOR UPDATE';
            $reservation = one($this->pdo, $sql, [$reservationId]);

            if ($reservation['statut'] !== 'CONFIRMED' || $ride['statut'] !== 'OPEN' || !Trajet::future($ride)) {
                fail(409, 'This reservation cannot be cancelled.');
            }

            // Only confirmed reservations count toward occupied seats.
            $sql = "UPDATE reservations SET statut = 'CANCELLED' WHERE id = ?";
            query($this->pdo, $sql, [$reservationId]);
        });
    }
}
