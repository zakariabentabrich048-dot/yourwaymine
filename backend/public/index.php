<?php

declare(strict_types=1);

// General configuration
ini_set('display_errors', '0');

date_default_timezone_set('Africa/Casablanca');

require_once __DIR__ . '/../services/Http.php';

// HTTP headers
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// CORS configuration
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

$allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:8000'
];

if ($origin !== '') {

    if (!in_array($origin, $allowedOrigins, true)) {
        respond([
            'message' => 'Origin not allowed.'
        ], 403);
    }

    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, Accept');

// Request method and URL
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$path = rtrim(
    parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '',
    '/'
);

// API health check
if (
    $method === 'GET' &&
    in_array($path, ['', '/api/health'], true)
) {
    respond([
        'success' => true,
        'message' => 'YourWayMine PHP API is running',
        'database' => 'Not checked'
    ]);
}

// Session configuration
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');

session_name('YWMSESSID');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'secure' => !empty($_SERVER['HTTPS'])
                && $_SERVER['HTTPS'] !== 'off',
    'samesite' => 'Lax'
]);

session_start();

// Import required files
// Database
require_once __DIR__ . '/../config/Database.php';

// Models
require_once __DIR__ . '/../models/Utilisateur.php';
require_once __DIR__ . '/../models/Trajet.php';
require_once __DIR__ . '/../models/Reservation.php';

// Middleware
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

// Services
require_once __DIR__ . '/../services/ReservationService.php';
require_once __DIR__ . '/../services/StateService.php';

// Controllers
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/TrajetController.php';
require_once __DIR__ . '/../controllers/ReservationController.php';
require_once __DIR__ . '/../controllers/AvisController.php';
require_once __DIR__ . '/../controllers/AdminController.php';
require_once __DIR__ . '/../controllers/ContactController.php';

// Database connection
try {

    $pdo = Database::connect();

    $pdo->exec(
        'SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED'
    );

    $state = new StateService($pdo);

    // Get requests
    if ($method === 'GET') {

        // Get application state
        if ($path === '/api/state') {
            respond($state->snapshot());
        }

        // Get CSRF token
        if ($path === '/api/csrf') {
            respond([
                'csrfToken' => AuthMiddleware::token()
            ]);
        }

        // Get connected user
        if ($path === '/api/user') {

            $user = AuthMiddleware::require($pdo);

            respond(
                Utilisateur::present($user, true)
            );
        }

        // Get all establishments
        if ($path === '/api/etablissements') {

            $database = $state->snapshot()['db'];

            respond($database['establishments']);
        }

        // Search available rides
        if ($path === '/api/trajets') {
            respond($state->search($_GET));
        }

        // Get a specific ride
        if (
            preg_match(
                '~^/api/trajets/(\d+)$~',
                $path,
                $matches
            )
        ) {

            $rideId = $matches[1];

            $database = $state->snapshot()['db'];

            foreach ($database['rides'] as $ride) {

                if ($ride['id'] === $rideId) {
                    respond($ride);
                }
            }

            fail(404, 'Ride not found.');
        }

        // Get reservations and history
        if (
            $path === '/api/reservations' ||
            $path === '/api/historique'
        ) {

            $user = AuthMiddleware::require(
                $pdo,
                'MEMBER'
            );

            $database = $state->snapshot()['db'];

            $userId = (string) $user['id'];

            $myReservations = array_values(
                array_filter(
                    $database['reservations'],
                    function ($reservation) use ($userId) {

                        return $reservation['userId'] === $userId;
                    }
                )
            );

            // Return user's reservations
            if ($path === '/api/reservations') {
                respond($myReservations);
            }

            // Get reservation history
            $reservationHistory = array_values(
                array_filter(
                    $myReservations,
                    function ($reservation) {

                        return $reservation['status'] !== 'CONFIRMED';
                    }
                )
            );

            // Get driver ride history
            $rideHistory = array_values(
                array_filter(
                    $database['rides'],
                    function ($ride) use ($userId) {

                        return $ride['driverId'] === $userId
                            && $ride['status'] !== 'OPEN';
                    }
                )
            );

            respond([
                'reservations' => $reservationHistory,
                'rides' => $rideHistory
            ]);
        }

        // Administrator statistics
        if ($path === '/api/admin/statistiques') {

            AuthMiddleware::require($pdo, 'ADMIN');

            $database = $state->snapshot()['db'];

            $statistics = array_map('count', $database);

            respond($statistics);
        }

        // Unknown GET endpoint
        fail(404, 'Endpoint not found.');
    }

    // Validate request method
    $allowedMethods = [
        'POST',
        'PUT',
        'DELETE'
    ];

    if (!in_array($method, $allowedMethods, true)) {
        fail(405, 'Method not allowed.');
    }

    // Security and request data
    AuthMiddleware::checkCsrf();

    // Read JSON data sent by React
    $data = body();

    // Initialize controllers
    $auth = new AuthController($pdo);

    $rides = new TrajetController($pdo);

    $reservations = new ReservationController($pdo);

    $admin = new AdminController($pdo);

    // Contact form
    if ($method === 'POST' && $path === '/api/contact') {

        $contact = new ContactController($pdo);

        $contact->create($data);

        respond([
            'success' => true,
            'message' => 'Message received.'
        ], 201);
    }

    // Authentication routes
    // Registration
    elseif ($method === 'POST' && $path === '/api/register') {

        $auth->register($data);
    }

    // Login
    elseif ($method === 'POST' && $path === '/api/login') {

        $auth->login($data);
    }

    // Logout
    elseif ($method === 'POST' && $path === '/api/logout') {

        AuthMiddleware::logout();
    }

    // Update user profile
    elseif ($method === 'PUT' && $path === '/api/profile') {

        $auth->profile($data);
    }

    // Ride management routes
    // Publish a ride
    elseif ($method === 'POST' && $path === '/api/trajets') {

        $rides->create($data);
    }

    // Edit a ride
    elseif (
        $method === 'PUT' &&
        preg_match(
            '~^/api/trajets/(\d+)$~',
            $path,
            $matches
        )
    ) {

        $rideId = id($matches[1]);

        $rides->edit($rideId, $data);
    }

    // Cancel or complete a ride
    elseif (
        $method === 'POST' &&
        preg_match(
            '~^/api/trajets/(\d+)/(annuler|terminer)$~',
            $path,
            $matches
        )
    ) {

        $rideId = id($matches[1]);

        $action = $matches[2];

        if ($action === 'annuler') {
            $status = 'CANCELLED';
        } else {
            $status = 'COMPLETED';
        }

        $rides->status($rideId, $status);
    }

    // Reservation routes
    // Create a reservation
    elseif (
        $method === 'POST' &&
        $path === '/api/reservations'
    ) {

        $reservations->create($data);
    }

    // Cancel a reservation
    elseif (
        $method === 'POST' &&
        preg_match(
            '~^/api/reservations/(\d+)/annuler$~',
            $path,
            $matches
        )
    ) {

        $reservationId = id($matches[1]);

        $reservations->cancel($reservationId);
    }

    // Review routes
    elseif ($method === 'POST' && $path === '/api/avis') {

        $review = new AvisController($pdo);

        $review->create($data);
    }

    // Administration routes
    // Update user status
    elseif (
        $method === 'PUT' &&
        preg_match(
            '~^/api/admin/utilisateurs/(\d+)/statut$~',
            $path,
            $matches
        )
    ) {

        $userId = id($matches[1]);

        $admin->status($userId, $data);
    }

    // Add a new establishment
    elseif (
        $method === 'POST' &&
        $path === '/api/admin/etablissements'
    ) {

        $admin->establishment($data);
    }

    // Remove a review
    elseif (
        $method === 'DELETE' &&
        preg_match(
            '~^/api/admin/avis/(\d+)$~',
            $path,
            $matches
        )
    ) {

        $reviewId = id($matches[1]);

        $admin->removeReview($reviewId);
    }

    // Unknown endpoint
    else {
        fail(404, 'Endpoint not found.');
    }

    // Return updated application state
    respond($state->snapshot());

}

// Error handling
// API errors
catch (ApiError $error) {

    respond([
        'message' => $error->getMessage()
    ], $error->status);
}

// Database errors
catch (PDOException $error) {

    error_log($error->getMessage());

    $errorCode = (int) ($error->errorInfo[1] ?? 0);

    if (in_array($errorCode, [1062, 1205, 1213], true)) {

        respond([
            'message' => 'A conflicting record or concurrent change was detected. Refresh and try again.'
        ], 409);
    }

    respond([
        'message' => 'Database error. Verify MySQL, schema.sql and config/local.php.'
    ], 500);
}

// Other server errors
catch (Throwable $error) {

    error_log($error->getMessage());

    respond([
        'message' => 'Server error. Check the PHP terminal.'
    ], 500);
}
