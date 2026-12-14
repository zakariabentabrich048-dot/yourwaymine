<?php

declare(strict_types=1);

final class TrajetController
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
            $rideData = rideInput($data);

            $sql = 'INSERT INTO trajets (
                        conducteur_id, etablissement_id, depart,
                        destination, date_depart, nb_places, notes
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)';

            $parameters = array_merge(
                [$user['id'], $user['etablissement_id']],
                $rideData
            );

            query($this->pdo, $sql, $parameters);
        });
    }

    public function edit(int $rideId, array $data): void
    {
        transaction($this->pdo, function () use ($rideId, $data) {
            $user = AuthMiddleware::require($this->pdo, 'MEMBER', true);
            $rideModel = new Trajet($this->pdo);
            $ride = $rideModel->locked($rideId);

            if ($ride['conducteur_id'] != $user['id']) {
                fail(403, 'Not your ride.');
            }

            // A ride with active bookings cannot be edited.
            if ($ride['statut'] !== 'OPEN' || !Trajet::future($ride) || $rideModel->reserved($rideId) > 0) {
                fail(409, 'Only future open rides without active bookings can be edited.');
            }

            $sql = 'UPDATE trajets
                    SET depart = ?, destination = ?, date_depart = ?, nb_places = ?, notes = ?
                    WHERE id = ?';

            $parameters = rideInput($data);
            $parameters[] = $rideId;

            query($this->pdo, $sql, $parameters);
        });
    }

    public function status(int $rideId, string $status): void
    {
        transaction($this->pdo, function () use ($rideId, $status) {
            $user = AuthMiddleware::require($this->pdo, null, true);
            $rideModel = new Trajet($this->pdo);
            $ride = $rideModel->locked($rideId);
            $isAdmin = $user['role'] === 'ADMIN';

            if (!$isAdmin && $ride['conducteur_id'] != $user['id']) {
                fail(403, 'Not your ride.');
            }

            if ($ride['statut'] !== 'OPEN') {
                fail(409, 'Ride is no longer open.');
            }

            if ($status === 'CANCELLED') {
                if (!$isAdmin && !Trajet::future($ride)) {
                    fail(409, 'Only future rides can be cancelled.');
                }
            } elseif ($status === 'COMPLETED') {
                if ($isAdmin || Trajet::future($ride)) {
                    fail(409, 'Only the driver can complete a departed ride.');
                }
            } else {
                fail(422, 'Invalid ride status.');
            }

            // Update the ride and its confirmed reservations together.
            query($this->pdo, 'UPDATE trajets SET statut = ? WHERE id = ?', [$status, $rideId]);

            $sql = "UPDATE reservations SET statut = ?
                    WHERE trajet_id = ? AND statut = 'CONFIRMED'";
            query($this->pdo, $sql, [$status, $rideId]);
        });
    }
}
