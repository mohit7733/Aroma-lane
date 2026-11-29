# Database schema

Database name: `aromalane`.

Variants are embedded on `products` so a PDP and a stock check are one document read. A separate `product_variants` collection would add joins without a reporting need at this size. Inventory history is still its own collection.

## users

- `name`, `email` unique, `phone`, `passwordHash`, `role`, `status` active|disabled
- `addresses[]`: label, name, phone, line1, line2, city, state, pincode, isDefault
- `refreshTokens[]` hashed, with expiry

## products

- `name`, `slug` unique, `brand` ObjectId, `description`, `productType` perfume|gift_set|accessory|sample
- `gender` men|women|unisex, `fragranceFamily`, `concentration`
- `notes.top[]`, `notes.heart[]`, `notes.base[]`
- `longevity`, `sillage`, `seasons[]`, `occasions[]`
- `images[]` url + alt
- `variants[]`: sku unique across the collection, barcode, sizeLabel, mrp, price, stock, weightGrams
- `collections[]` ObjectId, `related[]` ObjectId
- `bundleItems[]`: name, sizeLabel
- `flags`: featured, bestseller, newArrival, status draft|active
- `ratingAvg`, `ratingCount`

Indexes: slug, brand, gender, fragranceFamily, status, text index on name, `variants.sku` unique.

## brands

name, slug unique, description, logo, banner, seoTitle, seoDescription, status, sort.

## collections

name, slug unique, description, image, kind (category, campaign, gender, family, brand-group), featured, sort, seo fields.

## banners

placement hero|promo|story, title, subtitle, ctaLabel, href, image, sort, active.

## carts

`token` unique, optional `user`, `items[]` {product, sku, qty}, `couponCode`, `sampleIds[]`.

## orders

- `orderNumber` unique, user or guest email/phone
- `items[]` snapshot: name, sku, size, qty, mrp, price, isSample
- address snapshot, `subtotal`, `discount`, `shipping`, `tax`, `total`, `codAdvance`
- `payment`: method razorpay|cod|test, status pending|paid|failed, razorpayOrderId, razorpayPaymentId
- `status`: pending, confirmed, processing, shipped, delivered, cancelled
- `timeline[]`: status, note, at
- `trackingNumber`, `carrier`

## coupons

code unique, type percent|fixed|free_shipping, value, minOrder, maxDiscount, startsAt, endsAt, usageLimit, usedCount, firstOrderOnly, active, collectionIds[], productIds[].

## reviews

product, user, rating 1–5, title, body, longevity, sillage, status pending|approved|rejected, featured. Unique compound index user+product.

## inventory_logs

product, sku, delta, reason, order, admin, at.

## pages / faqs / menus / settings / notifications / contacts

- pages: slug, title, body (markdown), seo
- faqs: question, answer, sort, active
- menus: key header|footer, items[] {label, href, children[]}
- settings: single document for shipping, tax, samples, COD, store contact
- notifications: channel, to, template, payload, status
- contacts: name, email, phone, message, status

Orders and payments share the order document. A separate payments collection is unnecessary until refunds are partial; refund fields live on the order (`refund.status`, `refund.amount`, `refund.note`).
