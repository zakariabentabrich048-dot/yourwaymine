<?php

declare(strict_types=1);

// Run from the terminal: php backend/database/create_admin.php
if (PHP_SAPI !== 'cli') {
    exit;
}

require __DIR__ . '/../config/Database.php';

function prompt(string $text): string
{
    echo $text;

    return trim((string) fgets(STDIN));
}

$name = prompt('Admin name: ');
$email = strtolower(prompt('Admin email: '));
$password = prompt('Admin password (visible in this terminal; 8-72 bytes): ');

if (
    !$name || strlen($name) > 80 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 ||
    strlen($password) < 8 || strlen($password) > 72
) {
    fwrite(STDERR, "Invalid input.\n");
    exit(1);
}

try {
    $pdo = Database::connect();
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $sql = "INSERT INTO utilisateurs (nom, email, mot_de_passe, role)
            VALUES (?, ?, ?, 'ADMIN')";

    $statement = $pdo->prepare($sql);
    $statement->execute([$name, $email, $passwordHash]);

    echo "Admin created. Log in through React.\n";
} catch (Throwable $error) {
    fwrite(STDERR, "Could not create admin. Check connection and unique email.\n");
    exit(1);
}
