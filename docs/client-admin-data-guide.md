# AROMA LANE — Admin data guide (for client fill)

The short guide book is inside the admin under **Guide book**, and as a printable page at `/admin-guidebook.html`.

Shop sentences, the header menu, the footer, and the product-page promises are edited under **Words & menus**. They are no longer fixed in the website code.

Use this document to enter **real brand data** into the admin panel the same way the demo catalog is structured.

| Item | Value |
|---|---|
| Admin URL | `http://localhost:5173/admin` (or your live `/admin`) |
| Login | Seeded super admin email + password (from your team / `.env`) |
| Storefront | Opens from admin → **View store →** |

**How to use this file**
1. Create **Brands** first.
2. Create **Collections** next.
3. Create **Products** (link brand + collections).
4. Fill **Banners**, **Pages**, **FAQs**, **Coupons**, **Settings** (including testimonials).
5. Use **Inventory** only to adjust stock later.
6. **Orders / Customers / Reviews / Newsletter / Contact** are mostly live data — not seed content.

Each field below shows: **Label · Type · Required? · What to enter · Example**.

---

## 0. Login

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Email | text | Yes | Staff email | `admin@aromalane.com` |
| Password | password | Yes | Staff password | (your password) |

---

## 1. Overview

**No create form.** Read-only dashboard.

| Control | Purpose |
|---|---|
| From / To dates | Filter stats window |
| Apply | Reload metrics |

Shows: revenue, paid orders, all orders, customers, products, status counts, low/out of stock, recent orders, top sellers.

---

## 2. Products

**Path:** Admin → Products  
**Actions:** Add product · Edit · Archive · click row for detail pane

### Product form fields

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Name | text | Yes | Product display name | `Noir Circuit Extrait` |
| Brand | dropdown | Yes | Must exist under Brands first | `Oud & Ember` |
| Type | dropdown | Yes | `perfume` / `gift_set` / `accessory` / `sample` | `perfume` |
| Gender | dropdown | Yes | `men` / `women` / `unisex` | `men` |
| Family | text | Recommended | Scent family for filters | `Woody` |
| Concentration | text | Recommended | EDP, EDT, Extrait, Parfum, Discovery… | `Extrait` |
| Primary image URL | URL | Strongly recommended | Main bottle / pack shot | `https://…/product-1.jpg` |
| Second image URL | URL | Optional | Hover / gallery image 2 | `https://…/product-1b.jpg` |
| Longevity | text | Optional | Wear time shown on PDP | `10-12 hours` |
| Sillage | text | Optional | Projection | `Strong` |
| Top notes | text (comma-separated) | Optional | Opening notes | `Bergamot, Black pepper` |
| Heart notes | text (comma-separated) | Optional | Mid notes | `Cedar, Rose` |
| Base notes | text (comma-separated) | Optional | Dry-down | `Oud, Amber, Musk` |
| Description | textarea | Recommended | Long PDP copy | Full product story |
| featured | checkbox | Optional | Shows in homepage “featured” rail | ✓ if hero product |
| bestseller | checkbox | Optional | Homepage bestsellers + badge | ✓ |
| newArrival | checkbox | Optional | Homepage new arrivals + “New” badge | ✓ |
| Collections | multi-select chips | Recommended | Click to attach PLP categories | `For Him`, `Woody`, `Bestsellers` |

### Variants (repeatable — click **+ Add size**)

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Size | text | Yes | Size label on PDP / cart | `50ml` or `5ml Decant` |
| SKU | text | Recommended | Unique stock code (auto if empty) | `AL01-50ML` |
| Barcode | text | Optional | Barcode / EAN | `8901234567890` |
| MRP | number | Yes | Compare-at / strike price (₹) | `2999` |
| Price | number | Yes | Selling price (₹) | `2499` |
| Stock | number | Yes | Units available for this size | `20` |

### Product list actions

| Action | Meaning |
|---|---|
| Search | Filter by name / brand |
| Click product row | Opens detail (images, notes, variants) |
| Edit | Loads form for update |
| Archive | Soft-removes from catalog |

### Gift sets tip
- Set **Type** = `gift_set`.
- Use one variant (e.g. `3 x 5ml`).
- Bundle line items (“In this set”) are currently seeded in data/API; if you need custom vial lists for every gift set, ask the team to expose that field in admin.

---

## 3. Inventory

**Path:** Admin → Inventory  
**Purpose:** Change stock by SKU without editing the full product.

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| SKU | dropdown | Yes | Pick product + size | `Noir Circuit Extrait — 50ml (AL01-50ML)` |
| Stock | number | Yes | New stock quantity | `45` |
| Reason | text | Recommended | Audit note | `Restock from warehouse` |

Table columns (read-only): product image, name, size, SKU, price, stock.

---

## 4. Brands

**Path:** Admin → Brands  
**Actions:** Create · Edit · Delete

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Name | text | Yes | House name | `Maison Noor` |
| Slug (optional) | text | Optional | URL path; auto if blank | `maison-noor` |
| Description | textarea | Recommended | Brand blurb on brand page | Warm Middle Eastern… |
| Logo URL | URL | Recommended | Card / homepage brand image | `https://…/logo.jpg` |
| Banner URL | URL | Recommended | Brand page hero | `https://…/banner.jpg` |
| SEO title | text | Optional | Browser / Google title | `Maison Noor \| AROMA LANE` |
| SEO description | text | Optional | Meta description | Short SEO sentence |
| Sort | number | Optional | Lower = earlier in lists | `1` |

**Storefront impact:** `/brands`, `/brands/{slug}`, homepage “Shop by brand”.

---

## 5. Collections

**Path:** Admin → Collections  
**Actions:** Create · Edit · Delete

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Name | text | Yes | Collection title | `Middle Eastern` |
| Slug (optional) | text | Optional | URL `/collections/{slug}` | `middle-eastern` |
| Description | textarea | Recommended | Shown on PLP hero | Oud, saffron, amber… |
| Image URL | URL | Recommended | PLP hero + homepage tiles | `https://…/collection.jpg` |
| Kind | dropdown | Yes | `category` / `campaign` / `gender` / `family` / `gift` / `sale` | `category` |
| Featured on homepage | checkbox | Optional | Appears in “Shop the edit” | ✓ |
| Sort | number | Optional | Display order | `4` |

**Attach products:** open each Product → select collection chips → Save.

**Typical kinds to create**
- Gender: For Him, For Her, Unisex  
- Category: Middle Eastern, Designer Edit, Niche, Decants  
- Family: Woody, Floral, Aquatic, Gourmand  
- Campaign: New Arrivals, Bestsellers  
- Gift: Gift Sets  

---

## 6. Orders

**Path:** Admin → Orders  
**No create form** — orders come from checkout.

| Control | What it does |
|---|---|
| Status filter | All / pending / confirmed / processing / shipped / delivered / cancelled |
| Click order | Opens detail (address, items, totals, timeline) |
| Status buttons | Move order through fulfilment |
| Tracking number | Enter courier AWB (marks shipped) |
| Internal note | Private ops note |
| Record refund | Marks refund recorded |
| Print invoice view | Browser print |

---

## 7. Customers

**Path:** Admin → Customers

| Control | What it does |
|---|---|
| Search | Name / email / phone |
| Click customer | Addresses + related orders |
| Disable / Enable | Block or restore login |

---

## 8. Coupons

**Path:** Admin → Coupons  
**Actions:** Create · Edit · Delete

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Code | text | Yes | Customer enters at cart/checkout | `WELCOME10` |
| Type | dropdown | Yes | `percent` / `fixed` / `free_shipping` | `percent` |
| Value | number | Yes | % or ₹ amount (0 for free shipping) | `10` |
| Min order | number | Optional | Minimum cart subtotal (₹) | `999` |
| Max discount | number | Optional | Cap for percent coupons (₹); `0` = no cap | `500` |
| Usage limit | number | Optional | Total redemptions; `0` = unlimited | `100` |
| Active | checkbox | Yes | Live on storefront | ✓ |
| First order only | checkbox | Optional | New customers only | ✓ / ✗ |

---

## 9. Reviews

**Path:** Admin → Reviews  
**No create form** — customers submit on PDP (after login).

| Action | Meaning |
|---|---|
| Approve | Shows on product page |
| Reject | Hides from storefront |
| Feature / Unfeature | Highlight review (flag) |

Shows product thumb, rating, title, body, customer.

---

## 10. Banners / homepage CMS

**Path:** Admin → Banners  
**Actions:** Create · Edit · Delete

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Placement | dropdown | Yes | `hero` = main slider · `promo` = mid-page band · `story` = circular row under header | `hero` |
| Title | text | Yes | Headline on banner | `Find your lane` |
| Subtitle | text | Recommended | Supporting line | Premium perfumes… |
| CTA label | text | Recommended | Button text | `Shop bestsellers` |
| Link href | text | Recommended | Where button goes | `/collections/bestsellers` |
| Image URL | URL | Yes | Full-bleed / story image | `https://…/hero.jpg` |
| Sort | number | Optional | Lower first | `1` |
| Active | checkbox | Yes | Visible on homepage | ✓ |

**Suggested set for client**
- 2× **hero** slides  
- 1× **promo** (gift sets / sale)  
- 4× **story** circles (For Him, For Her, Decants, Gifts)

---

## 11. Static pages

**Path:** Admin → Pages  
**Actions:** Create · Edit · Delete  
**URL on site:** `/pages/{slug}`

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Title | text | Yes | Page H1 | `Shipping Policy` |
| Slug | text | Yes | URL segment (no spaces) | `shipping-policy` |
| Body | textarea | Yes | Full page text | Policy paragraphs |
| SEO title | text | Optional | Meta title | `Shipping \| AROMA LANE` |
| SEO description | text | Optional | Meta description | Short summary |

**Recommended pages:** About, Shipping, Returns/Refund, Privacy, Terms.

**FAQ note:** FAQ content is managed under **FAQs** tab (not Pages). Site URL: `/pages/faq`.

---

## 12. FAQs

**Path:** Admin → FAQs  
**Actions:** Create · Edit · Delete

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Question | text | Yes | Accordion title | `Are your products authentic?` |
| Answer | textarea | Yes | Expanded answer | Yes. Retail bottles are sealed… |
| Sort | number | Optional | Display order | `1` |
| Active | checkbox | Yes | Show on FAQ page | ✓ |

---

## 13. Newsletter

**Path:** Admin → Newsletter  
**No create form** — emails arrive from storefront footer “Join”.

| Column / action | Meaning |
|---|---|
| Email | Subscriber address |
| Joined | Signup date/time |
| Remove | Delete subscriber |

---

## 14. Contact inbox

**Path:** Admin → Contact inbox  
**No create form** — messages from `/contact`.

| Action | Meaning |
|---|---|
| Mark read | Clears “new” highlight |
| Delete | Remove message |

Shows name, email, phone, message, status, date.

---

## 15. Staff & roles

**Path:** Admin → Staff  
(Super admin only recommended)

| Field | Type | Required | What to fill | Example |
|---|---|---|---|---|
| Name | text | Yes | Staff display name | `Priya Sharma` |
| Email | text | Yes | Login email | `products@aromalane.com` |
| Password | password | Yes (on create) | Temporary password | (share securely) |
| Role | dropdown | Yes | `super_admin` / `product_manager` / `order_manager` / `inventory_manager` / `support` | `product_manager` |

List action: **Disable / Enable** account.

---

## 16. Settings

**Path:** Admin → Settings  
Click **Save settings** after edits.

### Store / commerce fields

| Field | Type | What to fill | Example |
|---|---|---|---|
| Announcement bar text | text | Top ticker on website | `Complimentary samples on orders above ₹2,000 · Free shipping above ₹999` |
| Flat shipping (₹) | number | Shipping when under free threshold | `99` |
| Free shipping threshold (₹) | number | Cart total for free ship | `999` |
| Tax rate | number | Decimal GST-style rate | `0.18` (= 18%) |
| COD advance (₹) | number | Partial COD advance | `250` |
| Sample unlock threshold (₹) | number | Cart value to pick free samples | `2000` |
| Max complimentary samples | number | How many samples allowed | `2` |
| Low stock alert level | number | Dashboard / ops alert | `5` |
| Support email | text | Footer / contact | `hello@aromalane.com` |
| Support phone | text | Footer / contact | `+91 98765 43210` |
| COD enabled | checkbox | Allow COD at checkout | ✓ |

### Notes from customers (homepage testimonials)

Section title in admin: **Notes from customers**  
Storefront block: **Worn and loved**

| Field | Type | What to fill | Example |
|---|---|---|---|
| Name | text | Customer display name | `Ananya R.` |
| Rating | number 1–5 | Stars | `5` |
| Quote | textarea | Testimonial text | `The decants arrived sealed…` |
| + Add quote | button | Add another testimonial | — |
| Remove | button | Delete that quote | — |

Remember to click **Save settings** after changing testimonials.

---

## Recommended fill order (checklist)

- [ ] Brands (with logo + banner URLs)
- [ ] Collections (with images + descriptions + featured flags)
- [ ] Products (images, variants, notes, flags, collections)
- [ ] Banners (hero / promo / story)
- [ ] Pages (policies + about)
- [ ] FAQs
- [ ] Coupons
- [ ] Settings (shipping, samples, announcement, testimonials)
- [ ] Staff (if needed)
- [ ] Spot-check storefront: home → collection → product → cart → checkout

---

## Image notes for the client

- Admin accepts **image URLs** (not file upload in this version).
- Host images on your CDN / Cloudinary / website and paste the HTTPS link.
- Prefer portrait product shots (~4:5) for cards; wide images for heroes/banners.
- Always preview in admin before publishing.

---

## What is *not* filled manually in admin

| Data | Source |
|---|---|
| Orders | Customer checkout |
| Customers | Registration / guest checkout |
| Reviews | Product page (logged-in customers) |
| Newsletter list | Footer signup |
| Contact messages | Contact form |
| Carts | Storefront sessions |

---

*Document version: AROMA LANE admin guide — for client data entry.*
