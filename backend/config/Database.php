<?php

declare(strict_types=1);

final class Database
{
    public static function connect(): PDO
    {
        $config = require __DIR__ . '/local.php';

        $dsn = 'mysql:host=' . $config['host']
            . ';port=' . $config['port']
            . ';dbname=' . $config['database']
            . ';charset=utf8mb4';

        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ];

        $pdo = new PDO(
            $dsn,
            $config['username'],
            $config['password'],
            $options
        );

        return $pdo;
    }
}
