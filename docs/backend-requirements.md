# Backend requirements

Stack: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Zod, Helmet, CORS, express-rate-limit.

## Principles

- Client prices are hints. Cart and order totals are recalculated from the database.
- Stock moves only when an order is created inside a transaction, and only for items that are not complimentary samples.
- Payment secrets stay in environment variables. If Razorpay keys are absent, checkout can complete in explicit test mode and the order is marked `payment.mode = test`.
- Uploads accept image URLs in this version. Cloudinary/S3 credentials are read from env and left unused until keys exist, so no secret is hardcoded.
- Shiprocket, SMS, email, and WhatsApp are service stubs that log a notification record. They send only when the matching env keys exist.

## Roles

`super_admin`, `product_manager`, `order_manager`, `inventory_manager`, `support`, `customer`.

| Area | super | product | order | inventory | support |
|---|---|---|---|---|---|
| Dashboard | yes | read | read | read | read |
| Products, brands, collections, CMS | yes | yes | no | stock fields | no |
| Orders, shipments | yes | no | yes | no | read + notes |
| Customers | yes | no | read | no | yes |
| Coupons | yes | no | no | no | no |
| Reviews | yes | yes | no | no | yes |
| Settings, staff | yes | no | no | no | no |

Enforced in `requirePermission`, not only in the UI.

## Pricing

```
line = variant.price * qty
subtotal = sum(lines excluding samples)
discount = coupon(subtotal) + automatic offers
shipping = 0 if subtotal - discount >= threshold else flat rate
tax = round((subtotal - discount) * taxRate)
total = subtotal - discount + shipping + tax
```

Samples are ₹0 and do not count toward the threshold. The threshold uses subtotal after discounts.

COD advance is a fixed amount from settings, capped below the order total. The remainder is due on delivery. Online payment uses Razorpay order + signature verification.

## Integrity

- Unique SKU index.
- Unique order number.
- Coupon usage increments only on successful order creation.
- Repeating the same Razorpay payment id does not create a second order.
- Two checkouts racing for the last unit: one transaction fails with 409.
