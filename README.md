# AROMA LANE

Premium perfume e-commerce platform — customer storefront, Express/Mongo API, and Super Admin dashboard.

## Stack

- **Frontend:** React, Vite, React Router, Redux Toolkit, Tailwind CSS, Axios, React Hook Form, Zod
- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT, RBAC
- **Brand:** AROMA LANE (logo in `client/public/logo.png`)

## Quick start

```bash
npm run install:all
npm run dev
```

- Storefront: http://localhost:5173  
- API: https://aroma-lane.onrender.com/api/health  
- Admin: http://localhost:5173/admin  

If `MONGO_URI` is empty, the API boots an in-memory MongoDB and seeds demo data automatically.

### Seed admin

- Email: `admin@aromalane.com`
- Password: `Admin@AromaLane1`
- Product manager: `products@aromalane.com` / `Product@Manager1`

Change these before any real deployment.

### Coupons in seed data

- `WELCOME10` — 10% off (min ₹999)
- `FREESHIP` — free shipping
- `FLAT200` — ₹200 off (min ₹1499)

## Documentation

See `/docs` for the reference audit, feature matrix, schema, APIs, and roadmap.

## Smoke test

With the API running:

```bash
npm run smoke
```

## Environment

Copy `server/.env.example` to `server/.env`. Optional integrations (Razorpay, Shiprocket, SMS, email, WhatsApp, Cloudinary) stay inactive until keys are provided.
