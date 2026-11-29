# Gap check — audit vs AROMA LANE (29 Nov 2026)

## Done (matches reference journeys)

| Area | Status |
|---|---|
| Premium homepage (hero, stories, rails, brands, testimonials, newsletter) | Done |
| Mega nav + mobile drawer + search suggest | Done |
| Collection PLP with multi-filters, sort, chips, pagination | Done |
| PDP variants, notes, reviews, related, wishlist, buy now | Done |
| Cart drawer/page, coupons, shipping/tax | Done |
| Checkout + samples threshold + COD/test pay | Done |
| Accounts, addresses, orders, track order | Done |
| Gift sets + complimentary samples | Done |
| Super admin with RBAC APIs | Done |

## Gaps found and fixed in this pass

### Admin (was incomplete)
- Missing nav modules: **Brands, Collections, Inventory, Pages, FAQs, Staff**
- Products were create-only → now **edit / archive**, flags, collections, image URL, barcode
- Orders lacked detail pane → now **order detail**, timeline, refund record, print
- Customers lacked search/disable/detail → added
- Dashboard lacked date filter + low/out-of-stock panels → added
- Coupons/banners lacked edit/delete → CrudAdmin now supports both

### Storefront
- Shop by scent family section → added on homepage
- Gift set “In this set” list → added on PDP
- Recently viewed → added on PDP
- Mobile sticky add-to-bag → added on PDP

## Still deferred (need live credentials / not inspectable on refs)

- Live Razorpay charges (test mode works; keys optional)
- Shiprocket label purchase
- SMS OTP login
- Email / WhatsApp send
- Cloudinary binary upload (URL fields work)
- EMI provider checkout
- Full admin menu-tree visual editor (menus seeded; change via DB/seed for now)
