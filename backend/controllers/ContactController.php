<?php
declare(strict_types=1);

final class ContactController
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function create(array $data): void
    {
        $name = strField($data, 'name', 80);
        $email = strField($data, 'email', 254);
        $subject = strField($data, 'subject', 80);
        $message = strField($data, 'message', 2000);

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            fail(422, 'Please enter a valid email address.');
        }

        $subjects = [
            'Ride or reservation',
            'Account support',
            'Technical issue',
            'Feedback or suggestion',
            'Other'
        ];

        if (!in_array($subject, $subjects, true)) {
            fail(422, 'Please choose a valid subject.');
        }

        if (mb_strlen($message, 'UTF-8') < 10) {
            fail(422, 'Your message must contain at least 10 characters.');
        }

        if (time() - (int)($_SESSION['last_contact'] ?? 0) < 10) {
            fail(429, 'Please wait a few seconds before sending another message.');
        }

        $sql = 'INSERT INTO messages_contact (nom, email, sujet, message) VALUES (?, ?, ?, ?)';
        $statement = $this->pdo->prepare($sql);
        $statement->execute([$name, $email, $subject, $message]);
        $_SESSION['last_contact'] = time();
    }
}
