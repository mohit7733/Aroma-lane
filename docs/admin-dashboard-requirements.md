# Super admin dashboard

Route prefix: `/admin`. The API prefix is `/api/admin`. The customer header does not link here.

## Modules

1. **Overview.** Revenue, orders, customers, products, orders by status, low stock, out of stock, recent orders, top sellers. Date range query `from` and `to`.
2. **Products.** List, create, edit, archive. Images by URL, variants, flags, related products.
3. **Brands.** CRUD, logo, description, SEO, active flag.
4. **Collections.** CRUD, kind, featured, sort order. Products are attached from the product form.
5. **Orders.** List, detail, status updates, tracking number, internal note, cancel, mark refund recorded.
6. **Customers.** Search, detail, order history, enable or disable.
7. **Coupons.** CRUD with the fields in the schema.
8. **Inventory.** Variant stock editor writes an inventory log. Low-stock list uses a threshold of 5.
9. **Reviews.** Approve, reject, feature.
10. **Content.** Banners, announcement, navigation labels, pages, FAQs.
11. **Settings.** Shipping rate, free-shipping threshold, tax rate, COD toggle and advance, sample threshold and allowance, store email and phone.
12. **Staff.** Super admin creates staff accounts and assigns a role. Permission checks are server-side.

Invoice: order detail can be printed from the browser. A PDF file is not generated in this version.

Staff passwords are hashed. The seed super admin is printed only in server logs on first seed and documented in `README.md` as a development credential that must be changed.
