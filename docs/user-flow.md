# User flows

## Browse and buy

1. Land on the homepage. Announcement, hero, and rails come from the API.
2. Open a mega-menu collection or a story tile.
3. Apply one or more filters and a sort. The URL holds the query so refresh keeps it.
4. Open a product. Choose a size. Price and stock update from that variant.
5. Add to wishlist (login required; the button returns to the same product after login).
6. Add to cart. Drawer shows the line, subtotal, and shipping message.
7. Apply a coupon. The server returns the new summary or a reason.
8. If the subtotal qualifies, choose complimentary samples.
9. Checkout: contact, address, pincode (6 digits), shipping method (standard), payment (online test/Razorpay or COD).
10. Server re-prices, checks stock, writes the order, decrements stock, increments coupon usage.
11. Confirmation page shows the order number.
12. Track page accepts order number and phone and shows the timeline.
13. Admin moves the order to processing, then shipped with a tracking number.
14. The customer track page shows the new status on the next load.

## Edge cases

- Out of stock: add to cart disabled.
- Invalid coupon: cart unchanged, message shown.
- Payment failure: order stays unpaid, stock is not deducted. Test-mode failure is a checkout option `simulateFailure`.
- Last unit: the losing request receives 409 and the cart line is not converted.
- Guest then login: carts merge by summing quantities per SKU, capped at stock.

## Admin

Login at `/admin/login` with a staff role. A customer token cannot call admin routes. A product manager cannot record a shipment.
