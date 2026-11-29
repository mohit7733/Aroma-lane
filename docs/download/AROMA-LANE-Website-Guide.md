# AROMA LANE — Website guide (for client review)

This document explains the **customer-facing storefront**: every main page, what the shopper sees, and which admin data powers it.

| Item | Value |
|---|---|
| Website URL | `http://localhost:5173/` (or your live domain) |
| Brand | **AROMA LANE** |
| Style | Premium perfume / decant boutique (inspired by Scentira, Perfume Network, Whiff Culture — original brand) |

---

## 1. Global chrome (every page)

### Announcement bar
- Black top ticker.
- Text comes from **Admin → Settings → Announcement bar text**.
- Typical: free shipping + complimentary samples messaging.

### Header
- Search (“Search fragrances”) → `/search?q=…`
- Logo → home
- Account / Login → `/account` or `/account/login`
- Wishlist → `/account/wishlist` (login required to save)
- Bag → opens **cart drawer**

### Main navigation
Typical links (from menus / routes):
- Shop / For Him / For Her / Collections / Brands / About

### Footer
- Brand blurb + support email/phone (**Settings**)
- Links: About, Contact, FAQ, Track order, Shipping, Returns, Privacy, Terms
- **Newsletter** email field + Join → saves to **Admin → Newsletter**
- Success message: *“Subscribed. Welcome to the lane.”*

---

## 2. Homepage `/`

Built from CMS + catalog flags.

| Section | What shopper sees | Admin source |
|---|---|---|
| Hero slider | Full-bleed image, title, subtitle, CTA | **Banners** with placement `hero` |
| Story circles | Round tiles under hero | **Banners** with placement `story` |
| Shop the edit | Large collection tiles | **Collections** with Featured on homepage |
| Everyone’s favourite | Product grid | Products with **bestseller** |
| Promo band | Mid-page image + CTA | **Banners** with placement `promo` |
| New arrivals | Product grid | Products with **newArrival** |
| Shop by scent family | Image tiles (Woody, Floral…) | Collections returned as scent families |
| Shop by brand | Brand cards with logos | **Brands** (logo) |
| Worn and loved | Star ratings + quotes | **Settings → Notes from customers** |

**Product cards show:** image (hover second image), % off, New / Bestseller badges, brand, name, price + MRP, rating, Quick add, View (quick view).

---

## 3. Collections (PLP) `/collections/{slug}`

Examples: `/collections/bestsellers`, `/collections/for-him`, `/collections/middle-eastern`

| Element | Description |
|---|---|
| Hero | Collection image + name + description |
| Filters | Brand, gender, family, concentration, in-stock, price min/max |
| Sort | Featured, bestselling, newest, price, rating |
| Grid | Product cards |
| Pagination | Page numbers when many products |

**Admin:** create collection → attach products via Product → Collections chips.

---

## 4. Brands

### Brand index `/brands`
- Grid of houses with banner/logo, name, short description.

### Brand page `/brands/{slug}`
- Hero image (banner preferred)
- Description
- Product grid for that house

**Admin:** Brands tab (name, logo, banner, SEO, description).

---

## 5. Product detail (PDP) `/products/{slug}`

| Block | Details |
|---|---|
| Gallery | Primary + secondary images; thumbnails |
| Brand link | Goes to brand page |
| Title, rating | Name + average stars / count |
| Price | Selling price, MRP strike, **% off** |
| Meta | Concentration · gender · taxes note |
| Size picker | Each variant with its own price; sold-out disabled |
| Qty | − / + |
| Actions | Add to bag · Buy now · Wishlist |
| Trust row | Free shipping / Partial COD / Authenticity |
| In this set | Gift-set vial list (when product is a gift set) |
| Specs | Longevity, sillage, family |
| Tabs | Description · Notes (top/heart/base) · Reviews |
| Write a review | Logged-in customers; appears after admin **Approve** |
| You might also like | Related products |
| Recently viewed | Local browser history of PDPs |
| Mobile sticky bar | Price + Add to bag |

**Admin:** Products tab (all fields + flags featured / bestseller / newArrival).

---

## 6. Search `/search?q=…`

- Results grid of matching products.
- Same product cards as homepage/PLP.

---

## 7. Cart

### Drawer (from Bag icon)
- Line items with image, size, qty, price
- Subtotal + free-shipping note
- View bag · Checkout

### Cart page `/cart`
- Full cart edit
- Coupon code field
- Totals (subtotal, discount, shipping, tax)
- Continue to checkout

**Admin coupons** power discount / free shipping rules.

---

## 8. Checkout `/checkout`

One-page checkout with sticky summary.

| Section | Fields / options |
|---|---|
| Contact & delivery | Name, email, phone, pincode, address lines, city, state |
| Payment | Test payment (dev) · Partial COD · Razorpay (needs live keys) |
| Samples | Complimentary sample picker when cart crosses sample threshold |
| Summary | Lines, subtotal, discount, shipping, tax, total |

After success → order confirmation `/order/{orderNumber}`.

**Admin settings** control: shipping flat, free-ship threshold, tax, COD, sample threshold/allowance.

---

## 9. Order tracking `/track`

- Form: order number + phone
- Shows status, tracking, timeline, items

Also linked from footer **Track order**.

---

## 10. Account

| Route | Purpose |
|---|---|
| `/account/login` | Email + password login |
| `/account/register` | Create customer account |
| `/account` | Profile, orders, addresses |
| `/account/wishlist` | Saved products |

---

## 11. Content & support pages

| Route | Content |
|---|---|
| `/pages/{slug}` | Static policies / about from **Admin → Pages** |
| `/pages/faq` | Accordion from **Admin → FAQs** |
| `/contact` | Contact form → **Admin → Contact inbox** |

---

## 12. Shopper journey (happy path)

1. Land on homepage → browse hero / bestsellers  
2. Open a collection → filter / sort  
3. Open PDP → pick size → Add to bag  
4. Cart drawer → apply coupon (optional) → Checkout  
5. Enter address → choose payment → Place order  
6. Track order later with order number + phone  
7. Optionally: wishlist, review, newsletter signup  

---

## 13. How admin data maps to the website

```
Brands          →  /brands, brand pages, product “house” name
Collections     →  /collections/*, homepage tiles, scent family
Products        →  cards, PDP, search, related
Banners         →  homepage hero / promo / stories
Pages + FAQs    →  footer policy & FAQ URLs
Coupons         →  cart / checkout discounts
Settings        →  announcement, shipping, tax, COD, samples, testimonials
Newsletter      →  footer Join list (admin view only)
Contact inbox   →  /contact submissions (admin view only)
Orders          →  created by checkout (admin fulfils)
Reviews         →  written on PDP, shown after Approve
```

---

## 14. What the client should review on the live site

- [ ] Homepage looks premium; images load; CTAs go to correct collections  
- [ ] Every brand has logo/banner and products  
- [ ] Collection pages have hero image + description  
- [ ] Each product has correct sizes, prices, notes, photos  
- [ ] Gift sets show “In this set” contents  
- [ ] Cart + coupon behave as expected  
- [ ] Checkout totals match Settings (shipping / tax / free ship)  
- [ ] Policies, FAQ, Contact, Track order work from footer  
- [ ] Newsletter signup appears in Admin → Newsletter  
- [ ] Testimonials match Admin → Settings → Notes from customers  

---

## 15. Deferred / not live yet (for client expectations)

These were audited on reference sites but are optional / need third-party keys:

- Live Razorpay charges (test mode works without keys for “Test payment”)  
- Shiprocket label purchase  
- SMS OTP login  
- Email / WhatsApp transactional send  
- Direct image file upload (URLs are used today)  
- EMI checkout widgets  

---

*Document version: AROMA LANE website guide — for client walkthrough.*
