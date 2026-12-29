# How Style Up works

Read this first when you come back to the project. Update it when something here changes.
Setup is in the [README](../README.md). What was cleaned up is in [CLEANUP.md](CLEANUP.md).

## Roles

| Role | Can do |
|---|---|
| Visitor | Browse, search, use the cart, contact form, newsletter |
| Customer | Everything above, plus order, follow orders, wishlist, addresses, reviews |
| Supplier | Manage own products and the own items in an order. Needs admin approval first |
| Admin | Approve suppliers and products, manage users, orders, categories, trash; see analytics and logs |

Admins are in their own table (`admin`) and log in on `/admin`. Customers and suppliers are in `users`.

## Folders

```
backend/
  api/            one PHP file per endpoint
  config/         database connection, CORS, constants
  database/       migrate.php, demo-data.php, create-admin.php, migrations/
  includes/       shared classes (see below)
  tests/          PHPUnit tests
  uploads/        uploaded images, not in git
frontend/
  App.tsx         all routes
  components/     pages and parts, admin/ and supplier/ for those dashboards
  lib/            API calls, contexts (login, cart, products, reviews), helpers
  tests/          Vitest tests
docs/             this file, clean-up notes, report/ (texts from the original project report)
```

### Important backend classes (`backend/includes/`)

| Class | Job |
|---|---|
| `Auth` | Login, tokens, who is asking |
| `OrderPricing` | **The only place that calculates order amounts** |
| `OrderService` | Places an order, with or without an account: checks address, locks stock, stores amounts |
| `Payments` | Keeps orders in step with Stripe: paid, expired, cancelled, refunded |
| `StripeClient` | Talks to Stripe and checks its messages. Refuses live keys |
| `OrderStatus` | Changes the status per item, keeps order status and stock correct |
| `ProductInput` | Checks product data from admin and supplier |
| `ImageUpload` | Checks and stores images |
| `PasswordReset`, `Mailer` | Reset links, sending email through SMTP |
| `ActivityLogger` | Writes the activity log |
| `Env`, `Migrator`, `Response` | Settings, migrations, JSON answers |

## Pages

| Address | Page | Who |
|---|---|---|
| `/` | Home | all |
| `/shop`, `/shop/<category>` | Shop, one page per category | all |
| `/new-arrival`, `/fashion`, `/decorations` | Product pages by theme | all |
| `/product-detail` | One product. Has no id in the address yet, so it is lost on reload | all |
| `/cart`, `/wishlist` | Cart, wishlist | all |
| `/about`, `/contact` | About, contact form and FAQ | all |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | For customers and suppliers | all |
| `/checkout`, `/order-confirmation` | Ordering, and the page after paying | all |
| `/order-tracking` | Follow an order. Guests use the order number and email address | all |
| `/profile`, `/order-history` | Account | customer |
| `/supplier-dashboard` | Products, orders, analytics | supplier |
| `/admin`, `/admin-dashboard` | Admin login and dashboard | admin |

## How the main things work

**Login.** The backend signs a token (7 days for users, 24 hours for admins). The browser keeps it in localStorage and sends it as `Authorization: Bearer`. Every request also checks that the account still exists and is active, so blocking a user works at once.

**Forgot password.** Customers and suppliers get an email with a link that works once, for 30 minutes, at most 3 emails per hour. The answer never shows whether an account exists. Only a hash of the link is stored. A reset raises `users.token_version`, which ends all earlier logins. Admins use `create-admin.php` instead.

**Prices.** The browser only sends product ids, quantities and an address. The server takes prices from the database. All prices are in euros. Shipping is €15, free above €100. Tax is 8%. The amounts are stored on the order, and every screen shows those stored amounts. `frontend/lib/pricing.ts` repeats the rule to show a total before ordering: change both together, the tests on both sides use the same figures.

**Stock.** Products are locked while an order is placed, so two customers cannot buy the last one. Cancelling puts stock back, reopening takes it again.

**Orders with several suppliers.** Every item has its own status and tracking number. The order's status follows from its items: it is as far as its slowest open item.

**Products from suppliers.** A new product waits as `PENDING` until an admin approves it. Suppliers must be approved too.

**Trash.** Deleted products and users go to the trash first and can be restored by an admin.

**Contact form.** Messages are stored in `contact_message` and shown to the admin under Notifications. No email is sent yet.

**Times.** The database and API use UTC. `frontend/lib/dates.ts` turns them into the visitor's own time.

**Payment.** Test payments through Stripe, or cash on delivery. Live keys are refused, so no real money can be taken.
1. The order is saved as `UNPAID` and its products are kept aside. Suppliers do not see it yet.
2. The customer pays on Stripe's own page, so card details never reach this shop. Which ways to pay appear there (cards, Bancontact, iDEAL, Wero) is switched on in the Stripe dashboard.
3. The order becomes `PENDING` only when Stripe confirms the right amount. The server asks Stripe when the customer returns, and Stripe also reports it to `payment/webhook`. Doing both, or the same message twice, changes nothing the second time.
4. Not paid after about half an hour, or cancelled: the products are for sale again. This happens with the next order, or with `php backend/database/release-unpaid.php`.

**Refunds.** The admin refunds a whole order with the button in the order details. Products that were not shipped yet go back in stock. Cash orders have no refund button, the admin sets their status. Cash counts as paid when the order is delivered.

**Guests.** An order keeps its own copy of the name, email and address. Guests have no account, so they find their order with the order number and email address.

## API

All addresses start with `/api/`. Answers look like `{"success": true, "message": "...", "data": ...}`. "User" means a logged-in customer or supplier, and always only their own data.

| Endpoints | Who |
|---|---|
| `auth/login`, `auth/register`, `auth/logout`, `auth/forgot-password`, `auth/reset-password`, `admin/login` | all |
| `products/get-all`, `get-by-id`, `get-images`, `get-reviews`, `categories/get-all` | all |
| `contact/create`, `newsletter/subscribe` | all |
| `orders/create`, `orders/lookup`, `payment/methods`, `payment/confirm`, `payment/cancel` | all |
| `payment/webhook` | Stripe, checked by its signature |
| `auth/me`, `verify-token`, `update-profile`, `update-password` | user |
| `address/*`, `wishlist/*` | user |
| `notifications/*` | user, admin for delete |
| `cart/*`, `orders/get-customer-orders` | customer |
| `products/add-review`, `update-review`, `delete-review` | customer (admin can delete) |
| `products/add-images`, `delete-image`, `set-primary-image` | supplier (own products), admin |
| `supplier/products/*`, `supplier/orders/*`, `supplier/analytics/*`, `orders/get-supplier-orders` | supplier |
| `orders/update-status` | supplier (own items), admin |
| `orders/get-all`, `admin/*`, `suppliers/*` | admin |

`backend/tests/Unit/EndpointLoginTest.php` holds the exact list of public endpoints. It fails when a new endpoint has no login check.

## Database

Built by the numbered files in `backend/database/migrations/`. The table `schema_migration` remembers which ones ran. All tables are in the schema `shop`, which only the backend can open. To change the database, add a new numbered file and never edit an old one.

PostgreSQL (Supabase) details: yes/no columns are 0 or 1, capital letters matter in comparisons (emails are compared with `LOWER`), and one failed query cancels the whole transaction.

| Tables | For |
|---|---|
| `users`, `customer`, `supplier`, `admin`, `address`, `password_reset` | Accounts |
| `category`, `products`, `product_images`, `product_review` | Catalogue |
| `cart`, `cart_item`, `wishlist` | Before ordering |
| `orders`, `order_item`, `payment` | Orders. Amounts and address are on `orders`, status and tracking on `order_item` |
| `stripe_event` | Messages from Stripe that were handled |
| `payment_method` | Old saved cards of the demo payment step, no longer used |
| `activity_logs`, `notifications`, `trash` | Admin |
| `contact_message`, `newsletter_subscriber` | Forms |

## Known limits

Not tested yet:
- Tested with PHP 8.3 for Windows on a real Supabase project. Not yet on Apache or Docker.
- One query to Supabase takes about 0.2 seconds from the computer it was tested on, because the project is in Ireland. Host the backend in the same region as the database.
- Email was tested with a local test mailbox, not yet with a real email service and its encryption (TLS).
- Payments were tested with an imitation of Stripe, not yet with a real Stripe account.
- The PHPUnit tests were run with a small stand-in for PHPUnit, not with PHPUnit itself.

Orders:
- When one supplier cancels only their part of an order, the order total stays the same.
- The chosen size and colour are not stored on the order.
- Refunds are always for the whole order.

Other:
- No limit on login attempts.
- The only email is the password reset: no order or newsletter confirmation yet. Guests must write down their order number.
- The admin's edit form does not save several images or colours, the supplier's form does.
- Restoring a product from the trash puts it live, even when it was never approved.

## Plan

1. Clean-up, setup, security and orders (done)
2. Stripe test payments and guest checkout (done)
3. Shipping zones, VAT, returns, email
4. Product options, comparing, better filters
5. Languages and service pages
6. SEO, tracking after consent, quality, deployment guide
