# Style Up

An online shop for fashion, accessories, furniture, decorations and paintings, with three roles: customer, supplier and admin.

This is a project for learning and demonstration. Payments run in Stripe's test mode: no real money is taken.

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Backend:** plain PHP 8.2+, no framework
- **Database:** PostgreSQL, online at Supabase (or locally with Docker)

How everything works (pages, API, database, known limits): [docs/PROJECT.md](docs/PROJECT.md)

## Run it

You need [Node.js](https://nodejs.org) 20 or newer, and one of the two backends below.

### Backend, option A: Supabase and PHP

The database is online, only PHP runs on your computer.

1. In [Supabase](https://supabase.com), create a project for this shop only.
2. Install PHP 8.2 or newer for Windows and turn on these extensions in `php.ini`: `pdo_pgsql` and `openssl`.
3. Copy `backend/.env.example` to `backend/.env`. In Supabase, open **Connect > Session pooler** and copy the host, user and password to the `DB_` lines. Use port 5432.
4. Build the tables and add demo data (leave out `--demo` for a real shop):
   ```
   php backend/database/migrate.php --demo
   ```

Then do the frontend steps below. `npm start` starts the API and the website together.

The tables are in a schema called `shop`, not in `public`. Do not add `shop` to the exposed schemas in Supabase: its web API would then offer customer data to the internet. `migrate.php` checks who can open the tables and warns you.

### Backend, option B: Docker

Runs everything on your own computer, also without internet. Not tested yet. Install Docker Desktop, then in the project folder:

```
docker compose up
```

This starts a local database with demo data and the API on http://127.0.0.1:8080. Emails from the shop are caught on this computer, read them on http://localhost:8025. It never touches the Supabase database.

### Frontend

```
cd frontend
copy .env.example .env
npm install
npm start
```

With Docker, use `npm run dev` instead of `npm start`: Docker already runs the API.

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

`php backend/database/migrate.php` runs the migrations that were not run yet and keeps your data. Make a backup first: Supabase's free plan does not make backups for you. The old MySQL database cannot be updated this way.

## Online payment

Without this step the shop only offers cash on delivery.

1. Create a free account on [Stripe](https://dashboard.stripe.com/register). It starts in test mode and needs no bank account.
2. In the Stripe dashboard, open **Developers > API keys** and copy the **Secret key**. It starts with `sk_test_`.
3. Put it behind `STRIPE_SECRET_KEY=` in `backend/.env`.
4. Under **Settings > Payment methods**, switch on Bancontact, iDEAL and Wero if Stripe offers them.

Pay with the test card `4242 4242 4242 4242`, any future date and any CVC. Live keys are refused.

On your own computer this is all. For a shop that is online, also add a webhook in Stripe for `https://your-site/api/payment/webhook.php` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded` and `refund.failed`. Put its signing secret behind `STRIPE_WEBHOOK_SECRET=`, and run `php backend/database/release-unpaid.php` every 10 minutes.

## Email

"Forgot password?" sends an email. With Docker this works at once and nothing leaves your computer. Without Docker, put the details of your email service in the `MAIL_` lines of `backend/.env`, and the address of the website in `APP_URL`. Without them the page tells people to use the contact form.

## Tests

| What | Where | Command |
|---|---|---|
| Frontend tests | `frontend/` | `npm test` |
| Type check | `frontend/` | `npm run type-check` |
| Production build | `frontend/` | `npm run build` |
| Backend tests | `backend/` | `composer install`, then `composer test` |

The backend tests need PHP, Composer and a running database. They build their own tables in a separate schema, `shop_test`, and never touch the shop's.

## Settings and secrets

Settings live in `backend/.env` and `frontend/.env`. Both are ignored by git: never commit them. Every setting is explained in the `.env.example` next to it. Everything in `frontend/.env` is visible in the browser, so never put a secret there.
