<?php

declare(strict_types=1);

final class ReservationController
{
    private ReservationService $service;

    public function __construct(PDO $pdo)
    {
        $this->service = new ReservationService($pdo);
    }

    public function create(array $data): void
    {
        $this->service->book($data);
    }

    public function cancel(int $reservationId): void
    {
        $this->service->cancel($reservationId);
    }
}
