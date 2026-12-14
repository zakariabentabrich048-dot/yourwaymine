<?php

declare(strict_types=1);

// Prepare the application data needed by React without exposing password hashes.
final class StateService
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function snapshot(): array
    {
        $pdo = $this->pdo;
        $user = AuthMiddleware::current($pdo);
        $isAdmin = ($user['role'] ?? null) === 'ADMIN';
        $userId = $user['id'] ?? null;
        $now = date('Y-m-d H:i:s');

        // Visitors can see future open rides from active drivers.
        $where = "r.statut = 'OPEN' AND r.date_depart > ? AND d.statut = 'ACTIVE'";
        $parameters = [$now];

        if ($isAdmin) {
            $where = '1 = 1';
            $parameters = [];
        } elseif ($user) {
            // Public rides are visible across all establishments.
            // Include the member's own rides and bookings for their history.
            $where = "(($where) OR r.conducteur_id = ? OR EXISTS (
                SELECT 1 FROM reservations own
                WHERE own.trajet_id = r.id AND own.passager_id = ?
            ))";

            $parameters[] = $userId;
            $parameters[] = $userId;
        }

        // Count confirmed bookings to calculate the remaining seats.
        $sql = "SELECT r.*, (
                    SELECT COALESCE(SUM(b.nb_places), 0)
                    FROM reservations b
                    WHERE b.trajet_id = r.id AND b.statut = 'CONFIRMED'
                ) AS reserved
                FROM trajets r
                JOIN utilisateurs d ON d.id = r.conducteur_id
                WHERE $where
                ORDER BY r.date_depart";

        $rideRows = query($pdo, $sql, $parameters)->fetchAll();
        $rides = [];

        foreach ($rideRows as $ride) {
            $rides[] = Trajet::present($ride);
        }

        $driverIds = array_values(array_unique(array_column($rideRows, 'conducteur_id')));

        // Reservations: all for admins, related reservations for members.
        $bookings = [];

        if ($isAdmin) {
            $bookings = query($pdo, 'SELECT * FROM reservations ORDER BY id DESC')->fetchAll();
        } elseif ($user) {
            $sql = 'SELECT b.* FROM reservations b
                    JOIN trajets r ON r.id = b.trajet_id
                    WHERE b.passager_id = ? OR r.conducteur_id = ?
                    ORDER BY b.id DESC';

            $bookings = query($pdo, $sql, [$userId, $userId])->fetchAll();
        }

        // Reviews for visible drivers, plus moderation information for the author.
        $reviews = [];
        $reviewRows = [];

        if ($isAdmin) {
            $sql = 'SELECT a.*, b.trajet_id, b.passager_id, r.conducteur_id
                    FROM avis a
                    JOIN reservations b ON b.id = a.reservation_id
                    JOIN trajets r ON r.id = b.trajet_id
                    WHERE a.modere = FALSE';

            $reviewRows = query($pdo, $sql)->fetchAll();
        } elseif ($driverIds) {
            // Build one PDO placeholder for each visible driver ID.
            $placeholders = implode(',', array_fill(0, count($driverIds), '?'));

            $sql = "SELECT a.*, b.trajet_id, b.passager_id, r.conducteur_id
                    FROM avis a
                    JOIN reservations b ON b.id = a.reservation_id
                    JOIN trajets r ON r.id = b.trajet_id
                    WHERE r.conducteur_id IN ($placeholders)
                    AND (a.modere = FALSE OR b.passager_id = ?)";

            $parameters = $driverIds;
            $parameters[] = $userId;

            $reviewRows = query($pdo, $sql, $parameters)->fetchAll();
        }

        foreach ($reviewRows as $review) {
            $isOwner = $userId !== null && $review['passager_id'] == $userId;
            $reservationId = null;
            $authorId = null;

            if ($isAdmin || $isOwner) {
                $reservationId = (string) $review['reservation_id'];
                $authorId = (string) $review['passager_id'];
            }

            $comment = $review['commentaire'];

            if ($review['modere']) {
                $comment = 'Review removed by moderation.';
            }

            $reviews[] = [
                'id' => (string) $review['id'],
                'reservationId' => $reservationId,
                'rideId' => (string) $review['trajet_id'],
                'driverId' => (string) $review['conducteur_id'],
                'userId' => $authorId,
                'score' => (int) $review['note'],
                'comment' => $comment,
                'date' => substr($review['date_avis'], 0, 10),
                'moderated' => (bool) $review['modere']
            ];
        }

        // Select only the relevant users, except for the admin dashboard.
        $userIds = array_merge($driverIds, array_column($bookings, 'passager_id'));

        if ($user) {
            $userIds[] = $userId;
        }

        $userIds = array_values(array_unique($userIds));
        $userRows = [];

        if ($isAdmin) {
            $userRows = query($pdo, 'SELECT * FROM utilisateurs ORDER BY id')->fetchAll();
        } elseif ($userIds) {
            $placeholders = implode(',', array_fill(0, count($userIds), '?'));
            $sql = "SELECT * FROM utilisateurs WHERE id IN ($placeholders)";

            $userRows = query($pdo, $sql, $userIds)->fetchAll();
        }

        $users = [];

        foreach ($userRows as $account) {
            $canSeePrivateData = $isAdmin || ($userId !== null && $account['id'] == $userId);
            $users[] = Utilisateur::present($account, $canSeePrivateData);
        }

        // Establishments and reservation data for the frontend.
        $schoolRows = query($pdo, 'SELECT id, nom, adresse FROM etablissements ORDER BY nom')->fetchAll();
        $schools = [];

        foreach ($schoolRows as $school) {
            $schools[] = [
                'id' => (string) $school['id'],
                'name' => $school['nom'],
                'address' => $school['adresse']
            ];
        }

        $reservations = [];

        foreach ($bookings as $booking) {
            $reservations[] = Reservation::present($booking);
        }

        // Keep the same JSON keys expected by the React application.
        return [
            'db' => [
                'establishments' => $schools,
                'users' => $users,
                'rides' => $rides,
                'reservations' => $reservations,
                'reviews' => $reviews
            ],
            'userId' => $userId === null ? null : (string) $userId,
            'csrfToken' => AuthMiddleware::token()
        ];
    }

    public function search(array $filters): array
    {
        $state = $this->snapshot();
        $database = $state['db'];

        $seats = integer($filters['seats'] ?? 1, 1, 8);
        $from = strField($filters, 'from', 100, false);
        $to = strField($filters, 'to', 100, false);
        $date = strField($filters, 'date', 10, false);

        $driverStatuses = array_column($database['users'], 'status', 'id');
        $results = [];

        foreach ($database['rides'] as $ride) {
            if ($ride['status'] !== 'OPEN') {
                continue;
            }

            $departure = new DateTimeImmutable($ride['date'] . ' ' . $ride['time']);

            if ($departure <= new DateTimeImmutable()) {
                continue;
            }

            if (($driverStatuses[$ride['driverId']] ?? null) !== 'ACTIVE') {
                continue;
            }

            if ($ride['availableSeats'] < $seats) {
                continue;
            }

            if (stripos($ride['from'], $from) === false || stripos($ride['to'], $to) === false) {
                continue;
            }

            if ($date !== '' && $ride['date'] !== $date) {
                continue;
            }

            $results[] = $ride;
        }

        return $results;
    }
}
