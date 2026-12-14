<?php

require __DIR__ . '/../services/Http.php';

date_default_timezone_set('Africa/Casablanca');

$testCount = 0;

function check(bool $valid): void
{
    global $testCount;

    if (!$valid) {
        throw new RuntimeException('Test failed');
    }

    $testCount++;
}

function rejects(callable $operation): void
{
    try {
        $operation();
    } catch (ApiError $error) {
        check(true);
        return;
    }

    throw new RuntimeException('Expected error');
}

// Integer validation.
check(integer('2', 1, 8) === 2);
rejects(function () { integer('1.5', 1, 8); });
rejects(function () { integer(9, 1, 8); });

// Password and departure validation.
rejects(function () { passwordInput(['password' => 'short']); });
rejects(function () { departure(['date' => '2020-01-01', 'time' => '08:00']); });
rejects(function () { departure(['date' => '2099-02-30', 'time' => '08:00']); });
rejects(function () { rideInput(['from' => 'Rabat', 'to' => 'rabat']); });

$ride = rideInput([
    'from' => 'Salé',
    'to' => 'Rabat',
    'date' => date('Y-m-d', strtotime('+1 day')),
    'time' => '09:00',
    'capacity' => '3'
]);

check($ride[3] === 3);

$passwordHash = password_hash('Example!123', PASSWORD_DEFAULT);
check(password_verify('Example!123', $passwordHash));

echo "$testCount validation tests passed.\n";
