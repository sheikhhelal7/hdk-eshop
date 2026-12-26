# HDK E-Shop

Commercial Bangla-first e-commerce web application built with a zero-backend architecture (Firebase Spark + Cloudinary + Vercel). Supports guest browsing, Cart/Wishlist persistence with login sync, Cash on Delivery (COD) checkout, unique order tracking numbers, printable A6/A4 delivery invoices, customer profiles, product variants/reviews/YouTube embeds, and an internal `/admin` management portal.

> **Confidential / Proprietary:** Private commercial repository. All rights reserved.

---

## Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 18, Vite 6, TypeScript 5, Tailwind CSS 3 |
| Routing | `react-router-dom` v6 (SPA rewrites via `vercel.json`) |
| Auth & Database | Firebase Authentication (Email/Password + Google) & Cloud Firestore |
| Media Storage | Cloudinary unsigned upload preset (`POST /image/upload`) |
| Image Cropping & QR | `react-easy-crop`, `qrcode.react` |
| Hosting & CI | Vercel (auto-deploy from `main`), GitHub Actions build check |

---

## Routes

Admin routes are intentionally **not linked** from any public or customer-facing UI and must be accessed directly by URL.

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Storefront catalog, hero slider, categories, filters, search |
| `/product/:id` | Public | Dedicated product view (gallery, hover zoom, YouTube video, color/size variants, share, reviews, random same-category suggestions) |
| `/login` | Public | Customer sign-in / sign-up (Email/Password + Google) |
| `/profile` | Authenticated | Customer profile, username, phone, Home & Billing addresses, default delivery area, password setup/change |
| `/orders` | Authenticated | Customer order history, tracking numbers, status, printable invoice |
| `/admin-login` | Direct URL only | Admin-only Email/Password login (rejects non-admin accounts) |
| `/admin` | Admin | KPI summary, order search/tracking, status history, courier note, A6/A4 invoice print |
| `/admin/products` | Admin | Product CRUD, multi-image upload/crop/reorder, `বিক্রয় মূল্য` / `অফার মূল্য` + auto discount %, YouTube URL, color variant photos, sizes |
| `/admin/categories` | Admin | Category CRUD, ordering, icons (including Men, Women, Kids, Panjabi), per-category color/size toggles |
| `/admin/banners` | Admin | Main slider (`2:1`) and side promo (`1:1`) banners with crop/adjust modal |
| `/admin/admins` | Admin | Promote/demote registered users by email (prevents self-demotion) |
| `/admin/settings` | Admin | Admin name, username, contact details, password setup/change |

---

## Environment Variables

Create `.env.local` for local development and configure the same keys in **Vercel → Project Settings → Environment Variables**. Never commit `.env.local`.

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
```

If Firebase variables are unset, the storefront runs in demo preview mode with fallback data.

---

## Local Development & Build

Requires **Node.js 20+** and `npm`.

```powershell
# Install exact dependencies
npm ci

# Start local dev server
npm run dev

# Type-check and build production bundle (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## Deployment

### 1. Application (Vercel)
- Push to `main` triggers automatic deployment on Vercel.
- `vercel.json` rewrites all routes to `/index.html` for React Router SPA navigation.
- GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci && npm run build` on every push and PR to `main` (Node 20).

### 2. Firestore Security Rules
Whenever `firestore.rules` changes, validate and deploy explicitly:

```powershell
npx -y firebase-tools@latest deploy --only firestore:rules --dry-run
npx -y firebase-tools@latest deploy --only firestore:rules
```

*(Ensure Firebase CLI is authenticated or `FIREBASE_TOKEN` / `GOOGLE_APPLICATION_CREDENTIALS` is set.)*

### 3. Initial Firebase & Cloudinary Setup
1. **Firebase Console → Authentication → Sign-in method:** Enable **Email/Password** and **Google**.
2. **Firebase Console → Authentication → Settings → Authorized domains:** Add `localhost` and your production Vercel/custom domain.
3. **First Admin Account:** Register normally via `/login`, then in **Firestore → `users/{uid}`** manually change `role` from `"customer"` to `"admin"`. Manage subsequent admins in `/admin/admins`.
4. **Cloudinary:** Create an **unsigned** upload preset restricted to image formats (`jpg`, `png`, `webp`) and set its name as `VITE_CLOUDINARY_UPLOAD_PRESET`.

---

## Firestore Collections

- `users/{uid}` — Profile, `role`, `username`, `phone`, `altPhone`, `address`, `homeAddress`, `billingAddress`, `billingSameAsHome`, `defaultDeliveryArea`, synced `cart` & `wishlist`.
- `categories/{categoryId}` — Name, carousel label, icon key, background class, `order`, `active`, `enableColorOption`, `enableSizeOption`.
- `products/{productId}` — Name, category, `price` (`অফার মূল্য`), `oldPrice` (`বিক্রয় মূল্য`), `stock`, `description`, `imageUrl`, `imageUrls`, `youtubeUrl`, `colors`, `sizes`.
- `banners/{bannerId}` — `type` (`main` | `side`), `title`, `subtitle`, `imageUrl`.
- `orders/{orderId}` — `orderId`, unique `trackingNumber` (`HDK-YYMMDD-XXXXXX`), `userId`, recipient details, `deliveryArea` (`Inside Dhaka` `৳60` / `Outside Dhaka` `৳120`), variant-aware `items`, `totalAmount`, `status`, `statusHistory`, `courierNote`.
- `reviews/{reviewId}` — `productId`, `userId`, `userName`, `rating` (1–5), `comment`, `createdAt`.

---

## Debugging

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| `auth/popup-blocked` | Browser or in-app browser blocked OAuth popup. | App auto-falls back to `signInWithRedirect`. If redirect drops on `*.vercel.app` due to third-party storage blocking, allow popups for the site in the browser address bar or test in Chrome/Safari. |
| `auth/unauthorized-domain` | Hosting domain missing from Firebase Auth allowlist. | Add domain under **Firebase Console → Authentication → Settings → Authorized domains**. |
| Google login does not create `users/{uid}` | Undeployed `firestore.rules` or cross-origin redirect returning `null`. | Deploy `firestore.rules`; inspect browser console and `/login` error alert. Ensure popups are allowed when testing on `*.vercel.app`. |
| Admin password stops working after Google login | Firebase "One account per email" unlinked the `password` provider when Google signed in with the same Gmail. | Send a password reset from **Firebase Console → Authentication → Users**, or once logged in with Google open `/admin/settings` (or `/profile`) and use **পাসওয়ার্ড সেট করুন** (`linkWithCredential` links password alongside Google without overwriting existing passwords). |
| `Missing or insufficient permissions` on orders, reviews, profile, or product edits | Live Firestore rules out of sync with repo `firestore.rules`, or user doc lacks `role: "admin"`. | Deploy latest `firestore.rules` and verify `users/{uid}.role` in Firestore. |
| Image upload fails | Missing/invalid Cloudinary env vars, preset set to Signed, or file > 5MB. | Verify `VITE_CLOUDINARY_CLOUD_NAME` and unsigned `VITE_CLOUDINARY_UPLOAD_PRESET` in `.env.local` / Vercel and redeploy. |
| Banner/product crop fails on pasted URL | Remote image server blocks CORS (`crossOrigin="anonymous"` canvas taint). | Upload the image file directly instead of pasting a third-party URL. |
| Invoice prints blank or includes page chrome | Browser print settings or popup styling. | Open the invoice modal in `/admin` or `/orders`, select **A6** or **A4**, and click the in-modal **প্রিন্ট করুন** button (uses `.print-invoice-root` `@media print` rules). Disable browser headers/footers in print dialog for clean box labels. |
| `npm run build` fails | Strict TypeScript errors (`tsc -b`). | Run `npx tsc --noEmit` to inspect exact file/line errors before pushing; CI blocks failing builds. |

---

© 2026 HDK E-Shop. Proprietary software. All rights reserved.
