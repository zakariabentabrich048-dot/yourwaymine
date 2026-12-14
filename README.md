# YourWayMine — Local Carpooling Platform

YourWayMine is an academic full-stack web application developed as part of the second-year full-stack web development training at CMC Tamesna, Morocco. It helps members of participating establishments discover shared rides and manage their daily commutes.

**Status:** Academic project in development. This repository is intended for local development and demonstration, not production hosting.

## Features

- Registration, login, logout and profile management.
- Public ride search and filtering; members can publish and manage their own trips.
- Seat reservations and cancellations within the same establishment.
- Trip and reservation history, and driver reviews after completed trips.
- Administration of users, establishments and reviews.
- Contact form and server-side validation.

## Technologies

- React, React Router (HashRouter), JavaScript, HTML and CSS.
- Native PHP with object-oriented models, controllers, services and PDO.
- MySQL with foreign keys, constraints and indexes.
- JSON API, PHP sessions, CSRF checks, password hashing and prepared statements.

## Structure

```text
YourWayMine/
├── backend/
│   ├── config/          # PDO connection and local configuration template
│   ├── controllers/
│   ├── database/        # Schema, optional demo seed and admin creation script
│   ├── middleware/
│   ├── models/
│   ├── public/          # PHP API entry point
│   ├── services/
│   └── tests/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── tests/
│   └── package.json
├── .gitignore
└── README.md
```

## Local installation

Prerequisites: Node.js 22 (with npm), PHP 8.2+ with PDO MySQL and mbstring enabled, and MySQL 8.0.16+ (not MariaDB). Git is recommended.

### 1. Database

Start MySQL. Execute `backend/database/schema.sql` in MySQL Workbench. Optionally execute `backend/database/seed.sql` on an empty database to load fictional demonstration records. The seed uses a stored procedure and needs the corresponding MySQL privileges. Do not run it against production data. `contact.sql` is unnecessary for a fresh installation because the schema already creates the contact table.

### 2. PHP backend

From the repository root in PowerShell, copy the template if you do not already have a local configuration:

```powershell
Copy-Item backend/config/local.example.php backend/config/local.php
```

Edit `backend/config/local.php` with your own MySQL settings. Keep that file private. Start the API:

```powershell
php -S localhost:8000 -t backend/public backend/public/index.php
```

If PHP is not on your Windows PATH, use `& "C:\xampp\php\php.exe"` instead of `php`. Verify the API health endpoint at http://localhost:8000/api/health (this endpoint does not check the database).

### 3. React frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm start
```

If the repository contains a matching `package-lock.json`, `npm ci` can be used instead of `npm install`. Open http://localhost:3000. The API currently uses `http://localhost:8000/api`; use localhost for both services.

### Demo accounts (local only)

After importing the optional seed, the administrator is `admin@example.com` and a member is `youssef@example.com`. Both use `Demo1234!`. Another member in the same establishment is `sara@example.com`. These accounts are fictional and must never be enabled on a production server. To create a separate admin without the seed, run `php backend/database/create_admin.php` from the project root and choose a private password.

## Tests and build

From the repository root:

```powershell
php backend/tests/validation.php
cd frontend
npm test
npm run build
```

Frontend tests cover domain helpers and mocked API calls. Backend tests cover validation. These do not replace browser tests or integration tests with a running MySQL database.

## Security and deployment

Never commit `backend/config/local.php`, environment secrets, real database exports or user information. Keep the demonstration database separate from real data. GitHub Pages cannot execute PHP or MySQL; a full deployment requires a PHP-capable server, a database and production-specific API, CORS and session configuration.

## Author

Zakaria Ben Tabrich — Full-stack web development trainee at CMC Tamesna.

[GitHub](https://github.com/zakariabentabrich048-dot/)
