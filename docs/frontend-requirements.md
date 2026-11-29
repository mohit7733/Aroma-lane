# Frontend requirements

Stack: React, JavaScript, Vite, React Router, Redux Toolkit, Tailwind CSS, Axios, React Hook Form, Zod.

Brand: **Aroma Lane**. Logo is the supplied black monogram. Do not use reference-store names or logos in the UI.

## Design tokens

Defined in `client/src/index.css`:

- `--color-primary` near-black `#111111`
- `--color-secondary` warm gold `#A68456`
- `--color-background` ivory `#F6F3EE`
- `--color-text` `#1C1A17`
- `--color-accent` `#8C1D18` (sale and alerts only)
- Display type: Cormorant Garamond. UI type: Outfit.

## Customer routes

| Route | Purpose |
|---|---|
| `/` | Homepage from CMS |
| `/collections/:slug` | Listing, filters, sort, pagination |
| `/products/:slug` | PDP |
| `/search?q=` | Search |
| `/cart` | Cart |
| `/checkout` | Address, shipping, samples, payment |
| `/order/:orderNumber` | Confirmation |
| `/track` | Track order |
| `/brands` and `/brands/:slug` | Brand index and brand listing |
| `/pages/:slug` | About, policies, FAQ |
| `/contact` | Contact form |
| `/account/login` `/account/register` | Auth |
| `/account` | Profile, orders, addresses, wishlist |

## UI pieces

- Announcement bar, header, mega menu, mobile drawer, search with suggestions.
- Hero slider, collection tiles, product rails, testimonial strip, newsletter, footer.
- Product card: 4:5 image, hover secondary image, badges, prices, rating, wishlist, quick add.
- Quick view modal.
- Filter sidebar and mobile filter drawer, chips, clear all.
- PDP gallery, variant picker, qty, add to cart, buy now, notes, specs, reviews, related.
- Cart drawer and cart page.
- Checkout steps on one page with a sticky summary.
- Empty, loading, and error states on every data view.
- Admin shell under `/admin` with its own navigation.

## States

- Prices display in INR with the Indian grouping style.
- Discount percent is `round((mrp - price) / mrp * 100)` when MRP is higher.
- Out-of-stock variants are visible and disabled.
- Guest cart id lives in `localStorage` and is sent as `x-cart-token`.
- After login, `POST /api/cart/merge` keeps the richer cart.
- Recently viewed slugs live in `localStorage` (max 8).

## SEO

- Per-route title and description via a small `Seo` component.
- Product JSON-LD on the PDP.
- `client/public/robots.txt` and a sitemap endpoint from the API.

## Responsive

- Mobile: hamburger, filter drawer, stacked PDP (gallery then buy box), sticky add-to-cart bar.
- Desktop: mega menu, 2-column PDP, 4-column grid, side filters.
