# Feature comparison

How a reference feature behaves, then what Aroma Lane implements. UI copy, logos, and product photography from the reference stores are not reused.

| Feature | Scentira | Perfume Network | Whiff Culture | Aroma Lane |
|---|---|---|---|---|
| Premium homepage | Story row, hero slider, gift sets, discovery sets, notes, testimonials-style creator row | Serif retail header, collection-led shopping | Dark hero, ticker, families, brands, decant sets, FAQ | CMS-driven homepage with the same section types |
| Mega navigation | Brands, him, her, discovery, notes, occasion, season, price | Designer dropdown, Middle Eastern, minis, sampling | Menu includes him/her, families, brands | Desktop mega menu + mobile drawer, editable in admin |
| Product listing | Grid, badges, “from” price, reviews, pagination | Large cards, % off, EMI line, rating, count | Size chips and quick add on cards | API-backed grid, badges, ratings, pagination |
| Advanced filters | Stock, category, type, price, brand, notes, concentration, gender, size | Availability, price, brand, size; clear all; sort in URL | Not fully inspected | Brand, price, gender, family, concentration, size, availability, type; chips; clear all; combined query |
| Product details | Gallery, sizes, notes, longevity, sillage, FAQ, related | Gallery, notes, profile, reviews, authenticity, buy now | Size chips seen on cards; full PDP not fully inspected | Gallery, variants, notes, specs, reviews, related |
| Product variants | Retail, 5/10/20 ml, partial, tester, own SKU and price | Size option, often 100 ml or 1.5 ml | 5/8/30 ml and retail | Embedded variants: price, MRP, SKU, barcode, stock |
| Wishlist | Swym pages exist; save flow not completed | Wishlist control on PDP | Header wishlist | Account wishlist API |
| Shopping cart | Drawer; free shipping over ₹999 | Cart count; checkout not completed | Cart button | Guest + user cart, qty, remove, coupon, shipping, tax |
| Sample selection | Popup above ₹2,000 | Choose 3 above ₹7,500; random below | Free gift above ₹5,000 | Choose up to 2 samples when subtotal crosses the admin threshold |
| Gift sets | Priced bundles with contents | Gift-with-purchase rule seen | Decant sets | Bundle products with included items |
| Customer accounts | Shopify account link; auth method unverified | Login and create account | Account and orders link | Email + password, JWT, addresses, orders |
| Order tracking | Track order page | Track order in nav and footer | FAQ describes tracking | Track by order number + phone |
| Product reviews | Count and write-review entry | Stars, bars, sort, search, photos, attribute scores | Stars on cards | Submit, moderate, feature; star display |
| Coupons | Referral widget seen; cart coupon unverified | Checkout price callout; coupon field unverified | Codes advertised on ticker | Percent, fixed, free shipping, min order, cap, expiry, usage limit |
| Partial COD | Shown on PDP | FAQ: ₹200–350 advance | COD mentioned in ticker | COD with configurable advance; Razorpay online path |
| Super admin | Not public | Not public | Not public | `/admin` with RBAC |

## Per-feature requirements

### Homepage

1. References use a campaign hero, category shortcuts, product rails, educational blocks, and a footer.
2. Hover on cards and story circles; sliders move by control or autoplay.
3. Frontend renders sections from `GET /api/cms/home`.
4. Backend stores banners and ordered sections.
5. Collections: `banners`, `settings`, products flagged featured / bestseller / new.
6. `GET /api/cms/home`, admin `PUT /api/admin/banners`, `PUT /api/admin/settings`.
7. Admin can add, reorder, and hide banners and edit announcement text.
8. Empty rails hide themselves. Broken image uses a bottle placeholder.

### Listing and filters

1. References filter a collection and show a count.
2. Selected filters stay visible; clear-all resets them; sort changes order.
3. Frontend sends query params and renders chips.
4. Backend applies all filters in one Mongo query and returns `total`.
5. Indexes on brand, gender, status, price, slug.
6. `GET /api/products` and `GET /api/collections/:slug`.
7. Admin assigns products to collections and edits filterable attributes.
8. Impossible ranges return an empty state. Out-of-stock products stay visible but cannot be added.

### Variants

1. One fragrance, many sizes, different prices.
2. Selecting a size updates price, stock, and the add-to-cart target.
3. Size buttons on the PDP; cards can quick-add the default in-stock size.
4. Stock checks and price reads happen on the server.
5. Variants embedded on the product; SKU unique.
6. Product payload includes variants.
7. Admin edits each variant’s MRP, price, SKU, barcode, stock.
8. Duplicate SKU rejected. Price must be ≤ MRP. Stock cannot go negative.

### Cart and checkout

1. References show drawer or cart count, shipping threshold, COD notes.
2. Qty steppers, remove, summary, address, payment choice.
3. Cart page, drawer, checkout form (React Hook Form + Zod).
4. Server recomputes every line, coupon, shipping, tax, and sample eligibility.
5. `carts`, `orders`, `coupons`, `settings`.
6. Cart and order routes below in `api-documentation.md`.
7. Admin edits thresholds, tax, coupons, and order status.
8. Invalid coupon, empty cart, and last-unit conflict return 400/409. Payment failure does not mark the order paid and does not decrement stock twice.

### Samples and gift sets

1. Threshold unlocks a sample picker or a gift.
2. Sample module lists eligible miniatures; gift sets are normal products with a contents list.
3. Checkout shows the picker only when the server says the cart qualifies.
4. Server validates sample ids and the threshold against the post-discount subtotal.
5. Sample products are products with `productType: sample`. Gift sets use `bundleItems`.
6. `POST /api/cart/samples`.
7. Admin marks samples and edits the threshold.
8. Samples are ₹0 lines, max quantity from settings, not themselves eligible to unlock more samples.

### Accounts, reviews, tracking

1. References expose login, wishlist, reviews, and a track page.
2. Account pages list orders; reviews need moderation before they affect the public rating.
3. Protected routes redirect to login.
4. JWT access + refresh; bcrypt passwords; review status workflow.
5. `users`, `reviews`, `orders`.
6. Auth, review, and track routes.
7. Admin can disable a customer, moderate reviews, and append tracking events.
8. Duplicate review per user per product rejected. Tracking requires order number and phone.

### Admin

Public reference sites do not expose admin. Requirements are taken from the product brief and from the merchandising those storefronts clearly need: products, brands, collections, orders, customers, coupons, stock, reviews, homepage, shipping and payment settings, and staff roles.
