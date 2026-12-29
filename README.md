# Style Up

An online shop for fashion, accessories, furniture, decorations and paintings, with three roles: customer, supplier and admin.

This is a project for learning and demonstration. No real payment is taken.

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Backend:** plain PHP 8.2+, no framework
- **Database:** MySQL 8 or MariaDB (Docker uses MariaDB 11.4)

How everything works (pages, API, database, known limits): [docs/PROJECT.md](docs/PROJECT.md)

## Run it

You need [Node.js](https://nodejs.org) 20 or newer, and one of the two backends below.

### Backend, option A: Docker (recommended, not tested yet)

Install Docker Desktop, then in the project folder:

```
docker compose up
```

This starts the database, builds the tables, adds demo data and starts the API on http://localhost:8080. phpMyAdmin is on http://localhost:8081. Emails from the shop are caught on this computer, read them on http://localhost:8025. Changes in `backend/` are live at once, nothing has to be copied.

### Backend, option B: XAMPP

1. Start Apache and MySQL in XAMPP.
2. Copy `backend/` to `C:\xampp\htdocs\styleup-api`. Copy it again after every change.
3. In that folder, copy `.env.example` to `.env` and check the database settings.
4. Build the tables and add demo data:
   ```
   C:\xampp\php\php.exe C:\xampp\htdocs\styleup-api\database\migrate.php --demo
   ```
5. In `frontend/.env` (next step), set `BACKEND_URL=http://localhost/styleup-api`.

### Frontend

```
cd frontend
copy .env.example .env
npm install
npm run dev
```

The shop opens on http://localhost:5173.

### Demo accounts

Only created by `--demo`, on a database that has no users yet. The password is `demo-password` for all of them.

| Role | Email | Login page |
|---|---|---|
| Admin | admin@demo.test | `/admin` |
| Customer | customer@demo.test | `/login` |
| Supplier | fashion@demo.test, home@demo.test | `/login` |

For a real admin account, run `php backend/database/create-admin.php you@example.com "Your Name"`. It asks for the password.

## Update an existing database

`php backend/database/migrate.php` runs the migrations that were not run yet and keeps your data. Make a backup first.

## Email

"Forgot password?" sends an email. With Docker this works at once and nothing leaves your computer. For XAMPP or a live site, put the details of your email service in the `MAIL_` lines of `backend/.env`, and the address of the website in `APP_URL`. Without them the page tells people to use the contact form.

## Tests

| What | Where | Command |
|---|---|---|
| Frontend tests | `frontend/` | `npm test` |
| Type check | `frontend/` | `npm run type-check` |
| Production build | `frontend/` | `npm run build` |
| Backend tests | `backend/` | `composer install`, then `composer test` |

The backend tests need PHP, Composer and a running database. They create their own database, `style_up_test`, and never touch the shop's.

## Settings and secrets

Settings live in `backend/.env` and `frontend/.env`. Both are ignored by git: never commit them. Every setting is explained in the `.env.example` next to it. Everything in `frontend/.env` is visible in the browser, so never put a secret there.
