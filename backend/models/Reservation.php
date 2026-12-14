<?php

declare(strict_types=1);

final class Reservation
{
    // Convert database column names into the keys used by React.
    public static function present(array $reservation): array
    {
        return [
            'id' => (string) $reservation['id'],
            'rideId' => (string) $reservation['trajet_id'],
            'userId' => (string) $reservation['passager_id'],
            'seats' => (int) $reservation['nb_places'],
            'status' => $reservation['statut'],
            'createdAt' => $reservation['date_reservation']
        ];
    }
}
