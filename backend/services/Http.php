<?php

declare(strict_types=1);

class ApiError extends RuntimeException
{
    public int $status;

    public function __construct(int $status, string $message)
    {
        $this->status = $status;
        parent::__construct($message);
    }
}

// HTTP responses and request data.
function fail(int $status, string $message): never
{
    throw new ApiError($status, $message);
}

function respond(mixed $data, int $status = 200): never
{
    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR
    );

    exit;
}

function body(): array
{
    $raw = file_get_contents('php://input');

    if (strlen($raw) > 20000) {
        fail(413, 'Request too large.');
    }

    if ($raw === '') {
        return [];
    }

    try {
        $data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException $error) {
        fail(400, 'Invalid JSON.');
    }

    if (!is_array($data)) {
        fail(400, 'Expected a JSON object.');
    }

    return $data;
}

// Input validation.
function strField(array $data, string $key, int $max, bool $required = true): string
{
    $value = $data[$key] ?? '';

    if (!is_string($value)) {
        fail(422, "Invalid $key.");
    }

    $value = trim($value);
    $length = preg_match_all('/./us', $value);

    if ($length === false || $length > $max || ($required && $value === '')) {
        fail(422, "Invalid $key (maximum $max characters).");
    }

    return $value;
}

function integer(mixed $value, int $min, int $max): int
{
    $number = filter_var($value, FILTER_VALIDATE_INT);

    if ($number === false || $number < $min || $number > $max || is_bool($value)) {
        fail(422, "Expected an integer between $min and $max.");
    }

    return $number;
}

function id(mixed $value): int
{
    return integer($value, 1, PHP_INT_MAX);
}

function departure(array $data): string
{
    $date = strField($data, 'date', 10);
    $time = strField($data, 'time', 5);
    $dateTime = "$date $time";

    $departure = DateTimeImmutable::createFromFormat('!Y-m-d H:i', $dateTime);

    if (!$departure || $departure->format('Y-m-d H:i') !== $dateTime || $departure <= new DateTimeImmutable()) {
        fail(422, 'Choose a valid future departure.');
    }

    return $departure->format('Y-m-d H:i:s');
}

function rideInput(array $data): array
{
    $from = strField($data, 'from', 100);
    $to = strField($data, 'to', 100);

    if (strcasecmp($from, $to) === 0) {
        fail(422, 'Choose two different locations.');
    }

    $date = departure($data);
    $capacity = integer($data['capacity'] ?? null, 1, 8);
    $notes = strField($data, 'notes', 500, false);

    return [$from, $to, $date, $capacity, $notes];
}

function passwordInput(array $data): string
{
    $password = $data['password'] ?? null;

    if (!is_string($password) || strlen($password) < 8 || strlen($password) > 72 || str_contains($password, "\0")) {
        fail(422, 'Password must contain 8–72 bytes.');
    }

    return $password;
}

// Prepared statements and database transactions.
function query(PDO $pdo, string $sql, array $args = []): PDOStatement
{
    $statement = $pdo->prepare($sql);
    $statement->execute($args);

    return $statement;
}

function one(PDO $pdo, string $sql, array $args = []): ?array
{
    $statement = query($pdo, $sql, $args);
    $row = $statement->fetch();

    return $row ?: null;
}

function transaction(PDO $pdo, callable $operation): mixed
{
    $pdo->beginTransaction();

    try {
        $result = $operation();
        $pdo->commit();

        return $result;
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }

        throw $error;
    }
}
