# Express.js Store

**Live demo: https://express-js-store.onrender.com/**

> [!NOTE]
> The demo is hosted on the **Render free plan**, which comes with some limitations:
>
> - **Sleep mode.** The service spins down after **15 minutes of inactivity**. The first request after that wakes it up and can take **up to a minute** to respond, so please be patient.
> - **Ephemeral filesystem.** Locally saved files are not persisted. Every time the service sleeps, restarts or is redeployed, files written to disk (such as **product images uploaded through the admin panel**) disappear, and products that referenced them will show broken images.
> - **Demo data is reset on startup.** The project is deployed with `RESET_DB_ON_START=true`, so every time the service wakes up, **all MongoDB collections are wiped** (users, products, orders, sessions). Accounts, products and orders you create on the demo are temporary, so you may need to sign up again after a period of inactivity.

---

## About the project

A small full-stack **online store** built with Node.js and Express as part of a Node.js course. It is server-side rendered (EJS templates, no front-end framework) and covers the typical building blocks of a real e-commerce app:

- **Authentication.** Sign up, log in, log out, and a forgot/reset password flow with expiring (15 min) tokens (reset emails are disabled, see [Email](#email-and-password-reset)). Passwords are hashed with Argon2.
- **Product catalog.** Public, paginated product list and product details pages.
- **Admin area.** Logged-in users can add, edit and delete their own products, including image uploads.
- **Shopping cart.** Add products to the cart, and remove them.
- **Orders and payments.** The cart becomes a `pending` order, which is paid through Stripe Checkout. A Stripe webhook marks the order as `paid` and clears the cart.
- **Order history and invoices.** Paid orders are listed on the orders page, and a PDF invoice can be downloaded for each of them (only by the owner of the order).
- **Security basics.** CSRF protection, a Content Security Policy with per-request nonces, secure session cookies, and input validation.

### Technologies and their purposes

| Technology | Purpose |
| --- | --- |
| **Node.js 24** (ES modules) | Runtime |
| **Express 5** | Web framework: routing, middleware, request handling |
| **EJS** | Server-side HTML templates (views and shared partials) |
| **MongoDB** + **Mongoose** | Database and ODM: users, products, orders, and schema validation |
| **express-session** + **connect-mongo** | Session management, with sessions stored in MongoDB (with a 1-day TTL) |
| **argon2** | Secure password hashing |
| **express-validator** | Validation and sanitization of form input (signup, login, products) |
| **csrf-sync** | CSRF protection using the synchronizer token pattern |
| **helmet** | Secure HTTP headers and Content Security Policy (with a nonce for inline scripts and Stripe allow-listed) |
| **cookie-parser** | Cookie parsing |
| **multer** | `multipart/form-data` handling for product image uploads (JPEG, PNG and WebP only) |
| **Stripe** | Payments through embedded Checkout, and webhooks for payment confirmation |
| **PDFKit** | Generating PDF invoices on the fly |
| **Resend** + **Nodemailer** | Email delivery via the Resend SMTP relay (set up in `services/`; the sending code is commented out, see [Email](#email-and-password-reset)) |
| **ts-migrate-mongoose** | Database migrations (see `migrations/`) |
| **nodemon** | Auto-restart during development |
| **Render** | Hosting of the live demo |

### Email and password reset

> [!WARNING]
> **Password reset does not work on the live demo.** The email code is included for reference only.

The project integrates [Resend](https://resend.com) (through its SMTP relay with Nodemailer, see `services/`) to send a welcome email after signup and a password-reset link. The sending code in `controllers/auth.js` is **commented out** because of the limitations of Resend's free plan without a verified domain:

- emails can only be sent **to the email address of the Resend account owner**, not to arbitrary registered users;
- sending to other recipients requires **verifying a domain** with Resend.

As a result, the "Forgot password" flow generates a reset token and stores it in the database, but the reset link is never delivered, so users can't complete a password reset. If you verify a domain in Resend, uncomment the `sendMail` blocks and set a real `from` address and `to` recipient to enable the emails.

### Payments with Stripe

Checkout uses Stripe's **embedded Checkout** (`ui_mode: 'embedded_page'`) in **test mode**, so no real money is ever charged. When the user clicks to pay, the server creates a Checkout Session from the pending order, and the checkout form is shown inside the page. After the payment, Stripe redirects the user to `/return` and also calls the `/webhook` endpoint (signature verified with `STRIPE_WEBHOOK_SECRET`). On `checkout.session.completed` the order is marked as `paid` and the user's cart is emptied.

To try it out, use any of the **Stripe test card numbers** below on the checkout page. For all of them, use **any future expiration date**, and any CVC (3 digits, or 4 digits for American Express).

**Successful payments**

| Brand | Number | CVC | Date |
| --- | --- | --- | --- |
| Visa | `4242 4242 4242 4242` | Any 3 digits | Any future date |
| Visa (debit) | `4000 0566 5566 5556` | Any 3 digits | Any future date |
| Mastercard | `5555 5555 5555 4444` | Any 3 digits | Any future date |
| American Express | `3782 822463 10005` | Any 4 digits | Any future date |
| Discover | `6011 1111 1111 1117` | Any 3 digits | Any future date |

**Decline / error scenarios**

| Number | Result |
| --- | --- |
| `4000 0000 0000 9995` | Declined with `insufficient_funds` |
| `4000 0000 0000 0002` | Always declined |
| `4000 0000 0000 3220` | Requires 3D Secure 2 authentication |

---

## Project structure

```
app.js              Entry point: middleware setup, routes, server start
constants/env.js    Reads and exports environment variables
database/db.js      MongoDB connection (+ optional demo reset on startup)
routes/             Route definitions (admin, auth, shop, checkout, webhook)
controllers/        Request handlers
models/             Mongoose schemas (User, Product, Order)
middleware/         Session, CSRF, auth guard, flash messages, uploads, current user
services/           Email clients (Resend / Nodemailer)
utils/              Invoice generation, pagination, file helpers, DNS fix
views/              EJS templates and partials
public/             Static CSS
assets/images/      Uploaded product images
migrations/         Database migrations
```

## Running locally

### Prerequisites

- Node.js 24.x
- A MongoDB database (e.g. a free MongoDB Atlas cluster)
- A Stripe account (test mode keys) and the [Stripe CLI](https://docs.stripe.com/stripe-cli) to forward webhooks locally
- *(Optional)* a Resend API key and a verified domain, only if you want to enable the email code

### Setup

```bash
npm install
```

Create a `.env` file in the project root:

```env
# Server
PORT=3000
BASE_URL=http://localhost:3000

# MongoDB
MONGODB_URI=<your MongoDB connection string>
MIGRATE_MONGO_URI=<connection string used by the migration CLI>

# Sessions
SESSION_SECRET=<a long random string>

# Stripe (test mode)
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (Resend)
RESEND_API_KEY=<your Resend API key>

# Demo only: wipe all collections on every startup
# RESET_DB_ON_START=true
```

Forward Stripe webhooks to your local server (this prints the `whsec_...` value to use as `STRIPE_WEBHOOK_SECRET`):

```bash
stripe listen --forward-to localhost:3000/webhook
```

> Session cookies are set with `secure: true`, so they are only sent over HTTPS. Behind a proxy such as Render this works out of the box (`trust proxy` is enabled). On plain `http://localhost`, browsers generally treat localhost as a secure context for cookies, but if login doesn't stick, check that setting in `middleware/session.js`.

### Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the server with Node |
| `npm run dev` | Start the server with nodemon (auto-reload) |
| `npm run migrate -- <command>` | Run the database migration CLI (e.g. `npm run migrate -- up`) |

The server will be available at http://localhost:3000.

## Deployment

The live demo runs on Render as a Node web service (`npm start`). Set the environment variables above in the Render dashboard, set `BASE_URL` to the public URL of the service, and register `https://<your-service>/webhook` as an endpoint in the Stripe dashboard. See the note at the top of this file about the limitations of the free plan.
