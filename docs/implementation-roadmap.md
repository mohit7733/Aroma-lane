# Implementation roadmap

## Phase 0 — Audit and plan

Done in `/docs`. Workspace was empty. Reference sites are Shopify (Scentira, Perfume Network) and a custom decant storefront (Whiff Culture).

## Phase 1 — Foundation

Monorepo folders `server` and `client`. Design tokens, Express app, Mongoose models, seed catalog, JWT, RBAC skeleton.

## Phase 2 — Catalog storefront

Homepage, mega menu, collection filters, search, PDP, quick view, wishlist button, recently viewed.

## Phase 3 — Cart and checkout

Persistent cart, coupons, shipping, tax, samples, order creation, test payment and Razorpay verification hook, confirmation, tracking.

## Phase 4 — Account

Register, login, addresses, orders, wishlist page.

## Phase 5 — Admin

Dashboard and CRUD for products, brands, collections, orders, customers, coupons, inventory, reviews, banners, pages, FAQs, settings, staff.

## Phase 6 — Hardening

Rate limits, helmet, CORS, unique SKU, transactional stock, sitemap, robots, responsive pass.

## Explicitly deferred

These need live merchant accounts and are stubbed behind env vars:

- Real Razorpay charges when keys are missing (test mode remains).
- Shiprocket label purchase.
- SMS OTP login (password auth ships now).
- Email and WhatsApp delivery.
- Cloudinary binary upload (image URL fields ship now).
- No-cost EMI provider.
- Partial refunds to a payment gateway (admin can record a refund).

## Local run

See the root `README.md`. Development can boot an in-memory MongoDB when `MONGO_URI` is unset, because a system MongoDB service was not present on the build machine.
