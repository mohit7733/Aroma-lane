# Testing notes

Automated smoke script: `server/scripts/smoke.mjs` (run after the API is up).

Manual journeys covered by that script:

1. Health, homepage CMS, collection filter, product by slug.
2. Register, login, refresh.
3. Add variant, update qty, apply coupon `WELCOME10`, select a sample above the threshold.
4. Checkout with test payment.
5. Track with order number and phone.
6. Admin login, list orders, mark shipped.
7. Customer track shows shipped.
8. Invalid coupon rejected.
9. Out-of-stock SKU rejected.
10. Second checkout of a forced last unit returns 409.
11. Product manager cannot patch settings (403).

UI checks happen against the Vite app in the browser after both servers start.
