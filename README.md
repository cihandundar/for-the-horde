# for-the-horde

Smartphone store built with Next.js 15, Prisma (MongoDB), NextAuth, Redux Toolkit and Stripe Checkout.

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The site runs at http://localhost:3000.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Generate the Prisma client and build for production |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Admin panel

Everything the store shows is stored in MongoDB and managed at `/admin`: products, categories, brands, blog posts, orders, messages, users, site content (home page slider, About Us, FAQ, footer, legal pages), and settings (tax, shipping methods, coupons).

To create the first admin, register on the site, then run:

```bash
npm run make-admin -- user@example.com
```

Log out and log in again to see the Admin link. After that, admins can promote other users from the panel.

Uploaded images are stored in MongoDB and served from `/api/images/[id]`.

## Checkout

The browser sends only product ids, quantities, the coupon code and the shipping method. `/api/stripe` looks up the prices and settings and calculates the total using `src/lib/pricing.ts`, which the cart page also uses. Once Stripe confirms the payment, the order is saved and stock is reduced exactly once, by whichever comes first: the webhook or the customer returning to `/checkout/success`.

### Webhook

In the Stripe dashboard, add an endpoint for `https://YOUR_DOMAIN/api/stripe/webhook` with the events `checkout.session.completed` and `checkout.session.async_payment_succeeded`, then put its signing secret in `STRIPE_WEBHOOK_SECRET`.

For local development, with the Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
