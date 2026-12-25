# PROJECTPLAN.md — HDK E-Shop

## 1. Architecture Overview
- **Brand & Language:** **HDK E-Shop** (Gadgets & Mobile Accessories), Bangla-first UI (`Hind Siliguri` + `Inter`).
- **Frontend:** React + Vite + TypeScript + Tailwind CSS (deployed on Vercel free tier).
- **Database & Auth:** Firebase Authentication (Email/Password + Google) + Cloud Firestore (Spark free plan).
- **Image Hosting:** Cloudinary (unsigned upload preset for admin product & banner photos — replaces Base64 `localStorage`).
- **CI/CD:** GitHub Actions build verification (`npm ci && npm run build`) on push/PR to `main`.
- **Payments:** Cash on Delivery (COD) with Inside Dhaka (`৳60`) / Outside Dhaka (`৳120`) delivery charge options (plus optional manual bKash/Nagad TrxID support if needed later).

## 2. Design System (From `hdk_e_shop (1).html`)
- **Color Palette (`tailwind.config.js`):**
  - `forest`: `950: #041A11`, `900: #072A1C`, `800: #0B2E1E`, `700: #0F422D`, `600: #145A3E`
  - `amberbrand`: `400: #FBBF24`, `500: #F59E0B`, `600: #EA580C`, `700: #C2410C`
  - Page background: `#F8FAFC`, primary text: `#1F2937`
- **Typography:** `Hind Siliguri` (Bangla), `Inter` (English/numbers).
- **Icons:** Font Awesome 6 (or `lucide-react` equivalents matching the reference).
- **UI Patterns:** Sticky white header with centered search + deep forest green horizontal category bar, floating right-edge cart widget, split hero banner (8-col main slider + 4-col side combo promo card), horizontal featured categories carousel, 1:1 square product cards with discount badges & wishlist toggle, slide-in cart drawer, and toast notifications.

## 3. Folder Structure
src/
├── components/
│   ├── Header.tsx             # Logo, search bar, action links, dark category nav
│   ├── FloatingCart.tsx       # Right-edge floating cart widget
│   ├── HeroBanner.tsx         # 8-col auto-slider + 4-col side promo card
│   ├── FeaturedCategories.tsx # Scrollable SVG/icon category strip
│   ├── ProductCard.tsx        # 1:1 image, discount badge, wishlist, cart/order buttons
│   ├── ProductModal.tsx       # Quick-view detail modal with qty selector
│   ├── CartDrawer.tsx         # Slide-in cart drawer (qty inc/dec, remove, checkout)
│   ├── AuthPromptModal.tsx    # Prompt at checkout: Google Sign-In or Email/Password
│   ├── WishlistModal.tsx      # Saved items modal (remove or move to cart)
│   ├── TrackOrderModal.tsx    # Lookup by Order ID (HDK-XXXX) or phone
│   ├── CheckoutModal.tsx      # Name, phone, address, Inside/Outside Dhaka COD
│   ├── OrderSuccessModal.tsx  # Confirmation modal displaying Order ID
│   ├── Footer.tsx             # Store info, contact, service highlights
│   ├── Toast.tsx              # Bottom-center toast notification
│   └── ProtectedRoute.tsx     # Role guard (`customer` vs `admin`)
├── context/
│   ├── AuthContext.tsx        # Firebase Auth + Firestore role lookup
│   ├── CartContext.tsx        # Cart state (`localStorage` for guests, synced to Firestore when logged in)
│   └── WishlistContext.tsx    # Wishlist state (`localStorage` for guests, synced to Firestore when logged in)
├── lib/
│   ├── firebase.ts            # Firebase app, auth, db initialization
│   └── cloudinary.ts          # Unsigned image upload helper
├── pages/
│   ├── Home.tsx               # Storefront (Hero, Categories, Filters, Product Grid, Trust Strip)
│   ├── Login.tsx              # Customer Sign up / Sign in (`/login`)
│   ├── AdminLogin.tsx         # Separate Admin Sign in (`/admin-login`)
│   ├── MyOrders.tsx           # Logged-in customer order history (`/orders`)
│   └── admin/
│       ├── AdminLayout.tsx    # Forest green header + 4 KPI cards + sidebar nav
│       ├── ManageOrders.tsx   # Search, status filter, status dropdown, delete
│       ├── ManageProducts.tsx # Add/Edit/Delete form + Cloudinary upload + list
│       ├── ManageCategories.tsx # Dynamic category CRUD + display order
│       ├── ManageBanners.tsx  # Main slider & side promo banner CRUD
│       └── ManageAdmins.tsx   # View admins & promote/demote users by email
└── types/
    └── index.ts               # User, Category, Product, Banner, Order, CartItem, WishlistItem types
firestore.rules
.github/workflows/ci.yml

## 4. Firestore Data Schema

### `users/{uid}`
- `uid`: string
- `name`: string
- `email`: string
- `role`: `"customer" | "admin"` (default `"customer"`)
- `phone`: string
- `address`: string
- `cart`: `Array<{ productId: string; name: string; price: number; qty: number; imageUrl: string }>` (optional sync)
- `wishlist`: `string[]` (array of `productId`s, optional sync)
- `createdAt`: timestamp

### `categories/{categoryId}`
- `name`: string (e.g., `"ইয়ারবাডস ও হেডফোন"`)
- `label`: string (short label for the carousel, e.g., `"ইয়ারবাডস"`)
- `bgColor`: string (optional Tailwind class or hex, e.g., `"bg-amber-50"`)
- `icon`: string (Font Awesome class name or icon key, e.g., `"fa-headphones"`)
- `order`: number (display order in navbar & carousel)
- `active`: boolean

### `products/{productId}`
- `name`: string
- `category`: string (matches a `categories.name`)
- `price`: number
- `oldPrice`: number (optional, used to compute `% ছাড়` discount badge)
- `stock`: number
- `description`: string
- `imageUrl`: string (Cloudinary URL)
- `createdAt`: timestamp

### `banners/{bannerId}`
- `type`: `"main" | "side"`
- `title`: string
- `subtitle`: string
- `imageUrl`: string (Cloudinary URL)
- `createdAt`: timestamp

### `orders/{orderId}`
- `orderId`: string (e.g., `"HDK-1042"`)
- `userId`: string (required — authenticated customer `uid`)
- `customerName`: string
- `customerPhone`: string
- `customerAddress`: string
- `deliveryArea`: `"Inside Dhaka" | "Outside Dhaka"`
- `deliveryCharge`: `60 | 120`
- `items`: `Array<{ productId: string; name: string; price: number; qty: number; imageUrl: string }>`
- `totalAmount`: number
- `status`: `"Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled"`
- `createdAt`: timestamp

## 5. Cart, Wishlist & Auth Flows
- **Cart & Wishlist:** Guests can freely add/remove items in both the **Cart** (with floating right-edge widget + slide-in drawer) and **Wishlist** (heart toggle on product cards + modal), persisted in `localStorage`. On login, merge any guest `localStorage` cart/wishlist into the user's Firestore doc so items carry across devices.
- **Checkout gate:** When a guest clicks **Checkout** (or **Order Now**), open `AuthPromptModal` prompting them to sign in or create an account via **Google Auth** or **Email/Password** (or redirect to `/login`). Once authenticated, automatically proceed to `CheckoutModal` with their cart intact.
- **Separate login pages:**
  - `/login` — Customer login/signup (defaults every new account to `role: "customer"`).
  - `/admin-login` — Separate Admin login page (no public signup; checks `role === "admin"` in Firestore after sign-in and rejects non-admin accounts).
- **Adding new admins (`/admin/admins`):** Since there is no backend server on the Spark free plan, an existing admin can enter a registered user's email to promote their `users/{uid}` document `role` from `"customer"` to `"admin"` (or demote another admin back to `"customer"`, preventing self-demotion). First admin is set manually once in the Firebase Console.

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Full storefront matching `hdk_e_shop (1).html` (guest browsing, cart & wishlist allowed) |
| `/login` | Public | Customer Sign up / Sign in (Google & Email/Password) |
| `/admin-login` | Public | Admin-only Sign in page (redirects to `/admin` if `role === "admin"`) |
| `/orders` | Customer | Logged-in customer's own order history and status |
| `/admin` | Admin | KPI cards (`মোট অর্ডার`, `মোট বিক্রি`, `পেন্ডিং`, `ডেলিভারড`) + Orders tab |
| `/admin/products` | Admin | Add/Edit/Delete products with Cloudinary image upload |
| `/admin/categories` | Admin | Add/Edit/Reorder/Delete dynamic categories |
| `/admin/banners` | Admin | Add/Delete `main` slider & `side` combo banners |
| `/admin/admins` | Admin | View all admins & promote/demote users by email |

## 6. Security Rules (`firestore.rules`)
- **products, categories & banners:** Anyone can `read`. Only `admin` role can `create`, `update`, `delete`.
- **users:** Authenticated user can `read`/`update` their own doc (`name`, `phone`, `address`, `cart`, `wishlist`), **cannot** modify their own `role`. `admin` can `read` all users and `update` any other user's `role`.
- **orders:** Authenticated user can `create` (with `userId == request.auth.uid` and `status == "Pending"`) and `read` their own orders. Only `admin` can `read` all orders, `update` `status`, and `delete`.

## 7. Environment Variables (`.env.local` & Vercel)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=

## 8. Build Checklist
1. Scaffold Vite React TS + Tailwind project with custom `forest` & `amberbrand` colors and `Hind Siliguri` / `Inter` fonts.
2. Add `src/lib/firebase.ts`, `src/lib/cloudinary.ts`, and `src/types/index.ts`.
3. Build `AuthContext` (with separate `customer` / `admin` role verification), `CartContext` (`localStorage` + Firestore sync), and `WishlistContext` (`localStorage` + Firestore sync).
4. Build `/login` (Customer) and `/admin-login` (Admin) pages plus `<ProtectedRoute>`.
5. Build the storefront (`/`) components and modals (`ProductModal`, `CartDrawer`, `AuthPromptModal`, `WishlistModal`, `TrackOrderModal`, `CheckoutModal`, `OrderSuccessModal`) matching `hdk_e_shop (1).html`.
6. Build `/orders` for customers and `/admin` (`AdminLayout`, `ManageOrders`, `ManageProducts`, `ManageCategories`, `ManageBanners`, `ManageAdmins`) for admins.
7. Replace all `localStorage` product/category/banner/order logic from the HTML prototype with Firestore queries + Cloudinary uploads (keep guest Cart & Wishlist in `localStorage` with login sync).
8. Add `firestore.rules` and `.github/workflows/ci.yml` (`npm ci && npm run build`).
9. Verify zero TypeScript or build errors with `npm run build`.
```[cite: 1]