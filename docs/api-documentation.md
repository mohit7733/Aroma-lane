# API documentation

Base URL: `https://aroma-lane.onrender.com/api`

Auth header: `Authorization: Bearer <accessToken>`  
Guest cart: `x-cart-token: <token>`

Errors: `{ "error": "message" }` with 400, 401, 403, 404, 409, or 500.

## Public

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | `{ ok: true }` |
| GET | `/cms/home` | banners, announcement, featured groups, testimonials, settings excerpt |
| GET | `/menus` | header and footer |
| GET | `/products` | `q, brand, collection, gender, family, concentration, size, minPrice, maxPrice, inStock, type, sort, page, limit` |
| GET | `/products/:slug` | product, related |
| GET | `/search/suggest?q=` | up to 6 names |
| GET | `/brands` | |
| GET | `/collections` | |
| GET | `/collections/:slug` | collection plus the same product query |
| GET | `/pages/:slug` | |
| GET | `/faqs` | |
| POST | `/contact` | name, email, message |
| POST | `/newsletter` | email |
| GET | `/track?orderNumber&phone` | timeline, no prices of other customers |

## Auth

| Method | Path | Body |
|---|---|---|
| POST | `/auth/register` | name, email, password, phone |
| POST | `/auth/login` | email, password |
| POST | `/auth/refresh` | refreshToken |
| POST | `/auth/logout` | refreshToken |
| GET | `/auth/me` | |
| PATCH | `/auth/me` | name, phone |
| POST | `/auth/addresses` | address |
| PATCH | `/auth/addresses/:id` | |
| DELETE | `/auth/addresses/:id` | |

Passwords: minimum 8 characters. Access token lifetime 15 minutes. Refresh token 14 days.

## Cart

| Method | Path | Notes |
|---|---|---|
| GET | `/cart` | priced summary |
| POST | `/cart/items` | `{ productId, sku, qty }` |
| PATCH | `/cart/items/:sku` | `{ qty }` qty 0 removes |
| DELETE | `/cart/items/:sku` | |
| POST | `/cart/coupon` | `{ code }` empty code clears |
| POST | `/cart/samples` | `{ sampleIds: [] }` |
| POST | `/cart/merge` | auth required |

## Wishlist, reviews, orders

| Method | Path | Notes |
|---|---|---|
| GET | `/wishlist` | auth |
| POST | `/wishlist/:productId` | toggle |
| GET | `/products/:slug/reviews` | approved |
| POST | `/products/:slug/reviews` | auth, pending until approved |
| POST | `/checkout` | contact, addressId or address, paymentMethod, simulateFailure |
| POST | `/payments/razorpay/verify` | orderId, razorpay ids, signature |
| GET | `/orders` | auth |
| GET | `/orders/:orderNumber` | owner |

## Admin (`requireAuth` + permission)

| Method | Path |
|---|---|
| GET | `/admin/stats?from&to` |
| GET POST PATCH | `/admin/products` `/admin/products/:id` |
| GET POST PATCH DELETE | `/admin/brands` `/admin/brands/:id` |
| GET POST PATCH DELETE | `/admin/collections` `/admin/collections/:id` |
| GET PATCH | `/admin/orders` `/admin/orders/:id` |
| GET PATCH | `/admin/customers` `/admin/customers/:id` |
| GET POST PATCH DELETE | `/admin/coupons` `/admin/coupons/:id` |
| POST | `/admin/inventory` `{ sku, stock, reason }` |
| GET PATCH | `/admin/reviews` `/admin/reviews/:id` |
| GET POST PATCH DELETE | `/admin/banners` |
| GET PATCH | `/admin/settings` |
| GET POST PATCH DELETE | `/admin/pages` `/admin/faqs` `/admin/staff` |

`DELETE` on products archives (`status: draft`) rather than removing order history.
