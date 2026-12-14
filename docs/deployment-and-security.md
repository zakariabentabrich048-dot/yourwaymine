# Deployment and security notes

This is a coursework application. The sample database and its shared demonstration password are for isolated local use only.

## Source review

Existing controls: prepared PDO queries, hashed passwords, session ID regeneration, CSRF tokens, role-based permissions, per-record ownership checks, booking transactions and row locks, and omission of password hashes from API results. CI verifies a subset of these controls against a temporary MySQL database; it is not a security audit or a production approval.

Before public hosting:
- Require HTTPS and configure PHP session cookies for HTTPS.
- Serve the React build and PHP API on the same origin (recommended). Configure the API base and CORS for the chosen host; the current source targets localhost.
- Keep the document root restricted to the public API entry point or a deliberately configured web server. Never expose backend configuration, source files, SQL seeds, or backups.
- Use an empty production database, a least-privilege MySQL account, and a unique administrator password. Do not import demo accounts.
- Add persistent login abuse controls, verified establishment membership, reliable contact-form rate limits, monitoring, backups, and privacy controls.
- Review dependency advisories, hosting settings and asset rights.

## Hosting options

1. One PHP-capable VPS or shared host with MySQL 8: deploy the React production build and route /api to the PHP front controller. This is the simplest same-origin arrangement for sessions.
2. A container platform with a separate managed MySQL 8 database: package the PHP application and static build in one web service. Keep configuration in host secrets, and test cookie/session behavior before release.
3. GitHub Pages cannot execute PHP or MySQL. It can host static screenshots or a separate clearly labeled mock frontend, but not the working full-stack app.

No live full-stack deployment has been performed. A hosting account, database, HTTPS configuration, and approval of any cost are needed first.
