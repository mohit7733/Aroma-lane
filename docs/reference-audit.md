# Reference website audit

Audit date: 29 November 2026.  
Sites inspected in a browser and through public Shopify catalog endpoints where those endpoints responded.

| Site | Stack observed | Audit method |
|---|---|---|
| https://scentira.in/ | Shopify | Homepage, Armaf collection, Club de Nuit Intense Man Pure Parfum PDP, menus, footer pages list |
| https://www.perfumenetwork.in/ | Shopify | Middle Eastern collection, Hawas PDP, header, footer, catalog JSON |
| https://www.whiffculture.com/ | Custom storefront (catalog JSON returned 404) | Homepage structure, announcement, product cards, footer |

Features that require a logged-in checkout or a completed payment are marked **unverified**. Nothing below is assumed from a typical Shopify theme if it was not seen.

---

## 1. Scentira

### Homepage

- Header is white, logo left, uppercase nav centered, icon row right: search, account, wishlist, cart. Body font is Assistant. Desktop nav: Brands, Men's, Women's, Discovery Set, Partials, New Arrivals, Accessories, Fragrance Guide.
- Brands is a long mega list of house collections (Acqua di Parma through Zimaya). Men's and Women's menus group shop-all, notes, concentration (EDP, EDT, cologne, extrait), occasion (office, gym, daily, date, wedding), season, price bands, bestsellers, top 10, new arrivals.
- A horizontal “story” row sits under the header: All Sale, Clearance, Under ₹299, Middle Eastern, Designer, Niche, Partials. Each item is a circular product image with a SALE pill.
- Hero is a full-bleed slider (2 slides observed) with a Black Friday sale message (“up to 60% off”) and a Shop Now button. A WhatsApp button floats on the right.
- Gift-set carousel: “Gifts that smell like celebration”, compare-at pricing, “Gift this”, link to all gift sets.
- Featured collection: “Festive deals”, product cards with brand, title, “5ml from” price, MRP, sale badge, review count, add to cart.
- Discovery sets carousel with a “How it works” three-step block.
- Shop by notes gallery: Oud, Gourmand, Aquatic, Sandalwood, Rose, Floral.
- “Not sure where to start?” video/text block and a creator recommendation row.
- “Everyone’s favourite” product rail.
- Popup: free samples unlocked on orders above ₹2,000, then a question “Who are you shopping for?” (Myself / Someone else). A separate “10% off” referral widget was present; the referral link shown was invalid.
- Footer links found in the DOM: About, Founder, Brands, FAQ, Contact, Track Order, Privacy, Refund, Shipping, Terms, Fragrance Guide blog, Rewards, Referrals, Reviews, Wishlist. No separate announcement bar above the header was visible; sale messaging lives in the story row and hero.

### Collection page (Armaf)

- H1 is the brand name plus a short editorial intro and a wide lifestyle image.
- Left filter column on desktop: out-of-stock show/hide, category with counts (EDP, EDT, hair perfume, extracts), product type (full size, perfume), price range, brand, notes, concentration, gender (Men, Women, Unisex), size.
- Sort: featured, most relevant, best selling, A–Z, Z–A, price low/high, date old/new and new/old.
- Cards show brand, title, “5ml from” price, optional MRP, percent-off, new-arrival and sale badges, review count, sold-out state. Pagination is numbered (page 1, 2, next), not infinite scroll.
- Multiple filters are designed as a combined facet UI. URL behaviour of every facet combination was not exhaustively clicked; sort links on Perfume Network do use query params (see below). Scentira facet URL shape: **partially verified**.

### Product detail (Armaf Club de Nuit Intense Man Pure Parfum)

- Gallery with previous/next. Zoom interaction was not isolated; multiple images exist in the catalog.
- Brand, title, review count, write-a-review, selling price and MRP (₹4,759 / ₹7,000 on the 150 ml retail bottle), 32% off, Snapmint-style “3 monthly payments”.
- Size picker with its own price: retail bottle, 5 ml decant, 10 ml, 20 ml, partial with box, 1.5 ml tester. Sold-out sizes show “Notify me when available”.
- Cross-sell: decant case and refillable atomiser with bundle savings (“Buy 2 save ₹299”).
- Trust row: partial COD, free shipping above ₹999, authenticity note that decants are rebottled by the retailer.
- Tabs: product description, scent notes, return and refund, about decants.
- Specs: launched, sillage, gender, longevity (10–12 hours), perfumer, family (woody spicy), best season.
- FAQ accordion, packing promise, “you might also like” with note chips and add to cart.
- On-page assistant prompts (“What does this smell like?”). That assistant is a third-party widget, not core catalog logic.
- Wishlist icon is global (Swym wishlist pages exist: `/pages/swym-wishlist`). Add-to-wishlist on this PDP was not clicked through to a saved state: **wishlist persistence unverified**.

### Cart, checkout, account

- Cart is a drawer (`section-cart-drawer`) plus a cart URL. Empty-cart, coupon field, and checkout steps were **not completed** (would create a real order). Business rules that were visible: free shipping above ₹999, partial COD, free-sample prompt above ₹2,000.
- Account is a Shopify customer account link. OTP vs password was **unverified**.
- Track order is a dedicated page (`/pages/track-order`). The tracking form was not submitted.

### Catalog shape (public products JSON)

- Variants are a Size option: retail bottle, 5/10/20 ml decants, partials, tester.
- Each variant has its own SKU, price, compare-at price, and availability.
- Product types include Bundle for discovery sets and gift sets. Gift copy lists the vials inside, a travel case, and a gift box.
- Vendor is sometimes the fragrance house and sometimes the store.

---

## 2. Perfume Network

### Header and collection

- Serif logo right, search field left (“Search our store”), login, account, wishlist, cart count.
- Nav: Designer (dropdown: for him / for her), Middle Eastern, Minis, Sampling, Accessories, Track your order, Weekly edit (blog), Contact. “More links” exists.
- Collection: breadcrumb, large serif H1, horizontal filter chips (Availability, Price, Brand, Size), sort default Best Selling, result count (477 products on the Middle Eastern collection).
- Clear and Clear all controls are in the filter UI.
- Sort is reflected in the URL (`?sort_by=best-selling`).
- Cards: large photography, title, selling price, MRP, percent off, EMI line, star rating and review count, Sold out and Bestseller badges. One card showed a checkout price callout (“Get for ₹4,715 at checkout”).
- Quick view was **not** confirmed as a separate modal on this collection. Quick add was not the primary card action here (Whiff Culture does expose Quick Add).

### Product detail (Rasasi Hawas)

- Image gallery (5 images), breadcrumbs, H1 with size, “inclusive of all taxes”.
- Certificate of Authenticity control.
- Single observed size on this product: 100 ml. Other catalog products use a Size option (1.5 ml vial, 100 ml).
- Add to Cart and Buy Now.
- Complimentary samples module: “Select your three complimentary samples.” Copy states samples are choosable on orders above ₹7,500; below that, random samples are added. Sample names are listed in the module.
- Gift-with-purchase line: Ajmal Aristocrat 14 ml worth ₹1,400 on purchase of 2 or more Middle Eastern products, with “View eligible products”.
- Review summary bars: compliments, longevity, price value, sillage.
- Review list with sort (recent, photos, rating, helpful), search, pagination, and a write-review form (name, email, location, rating, title, body, longevity, sillage, compliments, price value, order number, photo upload).
- “Carry it with” cross-sell (Pardevo refillable atomiser) and wishlist.
- Description includes fragrance notes (top / heart / base), family, character, season, occasion, projection, comparisons, who should buy it, and importer details.
- FAQ: authenticity, partial COD (₹200–350 advance depending on order value, no extra COD fee), dispatch 12–24 hours, delivery 2–5 days, link to returns. A pincode estimator is described as sitting near Buy Now; the estimator widget itself was **not interacted with**.
- Footer: contact, track order, FAQs, terms, privacy, refund, shipping and returns, shop, terms of service. Social: Twitter, YouTube, Instagram.

### Account and checkout

- Login and “Create an account” links are present (Shopify customer accounts). Password vs OTP: **unverified**.
- Cart quantity editing, coupons, address book, payment failure, and order confirmation: **unverified** (not completed, to avoid placing an order).

---

## 3. Whiff Culture

### Homepage

- Black announcement bar: WhatsApp community.
- Ticker: COD available, express shipping, 50,000+ orders, authenticity, best price, coupon codes (flat ₹100 off decant sets, 30% off named brand retail), free gift above ₹5,000, no-cost EMI.
- Dark cinematic hero, logo, wishlist, search, account, cart.
- Shop for him / her.
- Scent-family scroller: Fresh, Woody, Oud, Sweet, Citrus, Floral, Spicy, Amber, Leather, Aquatic, Gourmand, Fruity, Aromatic, Tobacco.
- New arrivals with inline size chips (5 ml plastic, 8 ml plastic, 8 ml metal, 30 ml glass, retail ml) and Quick Add. Rating and “Discovery set” badge on cards.
- Brand grid (100+ brands claimed).
- Decant-set section with a coupon callout.
- “Why choose us”: authenticity, order count, how decants are made, bottle formats, dispatch 24–48 hours via BlueDart and Delhivery.
- Curated bestsellers, FAQ accordion (decants, dispatch, tracking, shipping charges, couriers, damaged items), WhatsApp desk, email support.
- Footer: shop all, decant sets, discovery sets, Middle Eastern, bakhoor, designer, partials, testers, bestsellers, flash sale, authenticity, decanting FAQ, shipping, account, track order, privacy, terms, disclaimer.

Collection filters, PDP gallery, and checkout on Whiff Culture were **not opened page by page** in this pass. Card behaviour (size chips + quick add) was verified on the homepage.

---

## Business rules worth copying as behaviour, not as their copy

| Rule | Where seen |
|---|---|
| Several sizes, each with price, SKU, stock | Scentira variants; Whiff size chips |
| Decants, partials, testers, retail, discovery sets, gift sets | All three |
| MRP and selling price, percent off | Scentira, Perfume Network |
| Free shipping threshold | Scentira: above ₹999 |
| Complimentary samples with a minimum order | Scentira popup ₹2,000; Perfume Network choice of 3 above ₹7,500, random below; Whiff free gift above ₹5,000 |
| Partial COD (small advance, rest on delivery) | Scentira and Perfume Network FAQ |
| Coupons: fixed and percent, sometimes collection-scoped | Whiff ticker |
| Reviews with longevity and sillage | Perfume Network |
| Wishlist | All three (Swym pages on the Shopify stores) |
| Track order page | All three |
| EMI messaging | Scentira, Perfume Network, Whiff ticker. EMI checkout itself **unverified** |

---

## What was not verified

- Completed guest or logged-in checkout, payment success, and payment failure screens.
- Coupon rejection copy inside the cart.
- Saved addresses and order history inside a customer account.
- OTP login (no OTP screen was shown before authentication).
- Admin panels (none are public).
- Exact multi-filter URL encoding on Scentira.
- Image-zoom gesture on Scentira.
- Perfume Network pincode checker interaction.
- Whiff Culture collection filters and PDP beyond the homepage.
