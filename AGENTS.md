# AGENTS.md

## Goal
Build **HDK E-Shop**, a $0-cost, no-backend e-commerce MVP for gadgets and mobile accessories (Bangla-first UI). Non-tech owners manage orders, products, categories, banners, and admins via `/admin`.

## Stack & Constraints
- Frontend: React + Vite (TypeScript) + Tailwind CSS (`Hind Siliguri` + `Inter`)
- Hosting: Vercel (`.vercel.app`)
- Backend/DB/Auth: Firebase Spark plan (Auth + Cloud Firestore)
- Images: Cloudinary unsigned upload (no Firebase Storage — requires billing card)
- CI/CD: GitHub Actions (`npm ci && npm run build` on push/PR to `main`)
- Do NOT over-engineer: no custom backend server, no Redux, no payment gateway SDKs.

## Reference Files
- Design source: `./hdk_e_shop (1).html` — match its `forest` & `amberbrand` palette, layout, floating cart, split hero, category carousel, 1:1 product cards, and modals.
- Full spec & data schema: `./PROJECTPLAN.md` — follow all collections (`users`, `categories`, `products`, `banners`, `orders`), routes, and security rules defined there.

## Rules
1. Use environment variables (`VITE_FIREBASE_*`, `VITE_CLOUDINARY_*`). Never hardcode keys.
2. Public browsing, **Cart**, and **Wishlist** work for guests via `localStorage` (sync to `users/{uid}` on login). When a guest clicks Checkout/Order Now, open `AuthPromptModal` (Google or Email/Password).
3. Separate auth routes: `/login` (Customer signup/login, defaults `role: "customer"`) and `/admin-login` (Admin-only login, no public signup, rejects non-admins).
4. Enforce role checks on the client (`<ProtectedRoute>`) AND in `firestore.rules`. Allow existing admins to promote/demote other users by email in `/admin/admins` (prevent self-demotion).
5. Support Cash on Delivery (COD) with Inside Dhaka (`৳60`) and Outside Dhaka (`৳120`) delivery charges.
6. Keep components clean, modular, and strictly typed (no `any`).
7. Before finishing any task, run `npm run build` to verify zero TypeScript or Vite errors.
```[cite: 1]