# Airbnb Clone

A full-stack accommodation discovery, booking, and property-management platform built with the MERN stack (MongoDB, Express.js, React 19, Node.js). The application supports separate **Customer** and **Property-Owner Admin** portals with role-based access control, dynamic pricing, concurrency-safe availability validation, multi-image uploads, interactive maps, and verified stay reviews.

> **Payment Gateway Disclosure:** A real online payment gateway (such as Stripe or Razorpay) has **not** yet been integrated. Reservations are created with `paymentStatus: "Pending"` using `PayAtProperty` or `DemoReservation` holds, and no card, UPI, or online payment credentials are collected or processed.

---

## Project Overview

Airbnb Clone provides two role-scoped experiences backed by a RESTful Express + MongoDB API:

- **Customer Experience:** Browse stays by category, destination, price cap, dates, and guest count; inspect property details and interactive Leaflet maps; save wishlists; reserve dates with dynamic pricing; manage or cancel upcoming trips; and submit reviews for completed stays.
- **Property-Owner Admin Portal:** Register or sign in as a property owner (`host` role), publish and manage property listings, upload multiple property images (Cloudinary or local disk fallback), configure dynamic pricing and room inventory, block unavailable dates, review guest reservations, and inspect scoped guest and review analytics.

---

## Features

### User Registration and Login (Customer)
- Public customer registration (`/signup`, `/user/login`) and JWT-based authentication (`POST /api/auth/register`, `POST /api/auth/login`).
- Passwords hashed with `bcryptjs` and validated on login.
- Authenticated profile management (`PATCH /api/auth/profile`), password updates (`PATCH /api/auth/password`), and server-synced wishlists (`POST /api/auth/wishlist/:listingId`, `POST /api/auth/wishlist/sync`).

### Property-Owner Admin Registration and Login
- Dedicated owner portal entry (`/admin/login`, `/admin/register`) backed by `accountType: "admin"` during registration (assigned internal role `"host"`).
- Public registration cannot create platform super-admin (`"admin"`) accounts; platform super-admin seeding is restricted to CLI via `npm run seed:admin`.
- Protected owner routes verify both JWT validity and `"host"` role directly from MongoDB (`protect` + `authorizeRoles("host")`).

### Property Creation and Management
- Full owner-scoped CRUD for listings (`GET/POST /api/admin/listings`, `GET/PATCH/DELETE /api/admin/listings/:id`).
- Supports property metadata, structured addresses, coordinates (`lat`, `lng`), amenities, room details (`roomCount`, `availableRooms`, `beds`, `bedType`, `roomSizeSqFt`), active/inactive status, and owner-blocked date ranges.
- Listings with existing booking history are soft-deactivated (`isActive: false`) instead of permanently deleted to preserve reservation records.

### Multiple Image Uploads
- Supports uploading up to 10 images per request (`POST /api/admin/uploads/images`, max 5 MB per file, JPG/PNG/WEBP).
- Automatically uses **Cloudinary** when credentials are configured, or falls back to **local disk storage** served via `/uploads/properties`.
- Supports safe asset cleanup when removing images (`DELETE /api/admin/uploads/images`) or updating/deleting unbooked listings.

### Pricing and Availability
- Shared server/client dynamic stay pricing calculation (`backend/src/utils/pricing.js`, `frontend/src/utils/pricing.js`):
  - Base nightly rate or seasonal override (`pricing.seasonalPrice`)
  - Weekend nightly rate (`pricing.weekendPrice`) applied to Friday/Saturday nights (UTC)
  - Cleaning fee (`pricing.cleaningFee`, default `1200`)
  - Extra guest charges (`pricing.extraGuestFee` above `pricing.baseGuestsIncluded`)
  - 12% service fee on accommodation + extra guest charges
- Availability filtering on search (`GET /api/listings`) excludes listings with overlapping owner-blocked dates or exhausted `roomDetails.availableRooms` capacity.
- Concurrency-safe booking creation (`POST /api/bookings`) uses MongoDB multi-document ACID transactions with a per-listing document write lock (`Listing.bookingLockVersion`) on replica-set deployments (such as MongoDB Atlas) to prevent simultaneous overlapping double-bookings, returning `409 Conflict` when inventory is exhausted. On standalone MongoDB instances without replica-set transaction support, it falls back to an in-process per-listing async lock.

### Customer Browsing and Booking
- Category filters (`Amazing Pools`, `Cabins`, `Beachfront`, `Mountains`, `Historical`, `Trending`), destination search, max price filter, date availability, and guest capacity filtering.
- Interactive property map discovery using Leaflet and React Leaflet.
- Customer-only booking creation (`POST /api/bookings`), trip history (`GET /api/bookings`), and cancellation (`DELETE /api/bookings/:id`).

### Booking Management (Property Owner)
- Owner-scoped booking list with pagination, status/payment/timeframe/date-range filters, search, and sorting (`GET /api/admin/bookings`).
- Detailed booking breakdown (`GET /api/admin/bookings/:id`).
- Owners can cancel eligible `Confirmed` reservations (`PATCH /api/admin/bookings/:id/status`), restoring availability. Manual payment-status overrides without payment evidence are blocked.

### Reviews
- Public listing review retrieval (`GET /api/reviews/:listingId`) excluding moderated/hidden reviews.
- Customer-only review submission (`POST /api/reviews/:listingId`) enforcing:
  - Authenticated `"customer"` role (`401` if unauthenticated, `403` for `"host"`/`"admin"`).
  - Verification of an eligible `Completed` booking belonging to the customer for that specific property (`403` if missing or for an unrelated property).
  - Duplicate-review prevention per booking (`409` if already reviewed, backed by a partial unique index on `Review.booking`).
  - Automatic recalculation of the property's average rating.
- Scoped owner review dashboard (`GET /api/admin/reviews`).

---

## Technology Stack

### Frontend
- React 19
- Vite 8
- Tailwind CSS 4 (`@tailwindcss/vite`)
- React Router DOM 7
- Axios
- Lucide React
- React Datepicker
- Leaflet & React Leaflet
- Oxlint

### Backend
- Node.js (v18+ recommended; ESM)
- Express.js 5
- MongoDB & Mongoose 9
- JSON Web Tokens (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- File uploads (`multer`, `cloudinary`)
- `cors`, `cookie-parser`, `dotenv`

---

## Project Structure

```text
AirBnb-Clone/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── adminController.js
│   │   │   ├── authController.js
│   │   │   ├── bookingController.js
│   │   │   ├── listingController.js
│   │   │   └── reviewController.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   ├── models/
│   │   │   ├── Booking.js
│   │   │   ├── Listing.js
│   │   │   ├── Review.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── listingRoutes.js
│   │   │   └── reviewRoutes.js
│   │   └── utils/
│   │       ├── imageUpload.js
│   │       ├── pricing.js
│   │       ├── seed.js
│   │       └── seedAdmin.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── admin/
│   │   │   ├── components/
│   │   │   ├── layouts/
│   │   │   └── pages/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js (v18 or later)
- npm
- MongoDB Atlas cluster (recommended for replica-set transaction support) or local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/priyadarshinimisha12-alt/Airbnb-Clone.git
cd AirBnb-Clone
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in your local values:

```bash
cp .env.example .env
```

Start the backend development server (or production start):

```bash
npm run dev
# or
npm start
```

The API listens on `http://localhost:5000` by default.

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`:

```bash
cp .env.example .env
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Environment Variables

Never commit `.env` files containing real credentials. Only `.env.example` files with placeholder values are tracked in Git.

### Backend (`backend/.env`)

| Variable | Required | Description | Example / Placeholder |
|---|---|---|---|
| `PORT` | No | Express server port (defaults to `5000`) | `5000` |
| `CLIENT_URL` | No | Allowed frontend origin for CORS | `http://localhost:5173` |
| `MONGO_URI` | Yes | MongoDB connection string | `your_mongodb_connection_string` |
| `JWT_SECRET` | Yes | Secret key used to sign/verify JWTs | `your_secure_jwt_secret` |
| `ADMIN_NAME` | For `seed:admin` | Name for seeded platform admin account | `Platform Admin` |
| `ADMIN_EMAIL` | For `seed:admin` | Email for seeded platform admin account | `admin@example.com` |
| `ADMIN_PASSWORD` | For `seed:admin` | Password (>= 6 chars) for seeded platform admin | `change_this_secure_password` |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name (optional) | `""` |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key (optional) | `""` |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret (optional) | `""` |

### Frontend (`frontend/.env`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_API_URL` | No | Backend API base URL (defaults to `http://localhost:5000/api`) | `http://localhost:5000/api` |

> **Security Note:** Frontend `VITE_*` variables are bundled into client assets and are publicly visible in the browser. Never place API secrets, database URIs, or JWT secrets in `frontend/.env`.

---

## MongoDB Configuration & Safe Seeding

- **MongoDB Atlas / Replica Set:** Recommended because `POST /api/bookings` uses MongoDB multi-document transactions (`mongoose.startSession()` + `session.startTransaction()`) combined with a `Listing` document write lock (`bookingLockVersion`) to serialize concurrent booking requests safely.
- **Standalone Local MongoDB:** Supported; if MongoDB reports that transactions are unavailable on a standalone server, `bookingController.js` automatically falls back to an in-process per-listing async lock (note: in-process locking applies only to a single Node.js process).

### Non-Destructive Database Seeding

To insert sample listings safely without deleting existing properties, bookings, or users:

```bash
cd backend
npm run seed
```

`seed.js` checks each sample property by `(title, location)` and only inserts missing entries.

To create a platform super-admin account configured in `backend/.env`:

```bash
cd backend
npm run seed:admin
```

---

## Cloudinary Setup and Local Image-Storage Fallback

Image upload behavior is handled in `backend/src/utils/imageUpload.js`:

1. **Cloudinary Mode:** When `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are all non-empty in `backend/.env`, uploaded images are streamed to Cloudinary under the `airbnb-clone/properties` folder (`source: "cloudinary"`).
2. **Local Storage Fallback:** When any Cloudinary credential is omitted, uploaded images are saved under `uploads/properties/` with randomized UUID filenames (`source: "local"`) and served statically at `/uploads/properties/<filename>`.

---

## Authentication and Authorization

- **JWT Verification (`protect`):** Extracts `Authorization: Bearer <token>`, verifies `JWT_SECRET`, loads the user from MongoDB (never trusting stale role claims in the token), checks `isActive !== false`, and attaches `req.user`. Returns `401` on missing/invalid tokens and `403` if suspended.
- **Role Enforcement (`authorizeRoles(...roles)`):**
  - **Customer (`"customer"`):** Required for `POST /api/bookings` and `POST /api/reviews/:listingId`. Property owners (`"host"`) and unauthenticated callers receive `403` and `401`, respectively.
  - **Property Owner (`"host"`):** Required for all `/api/admin/*` endpoints. All property, booking, guest, and review queries are strictly scoped to `listing.host === req.user._id`.
  - **Review Eligibility:** `POST /api/reviews/:listingId` additionally verifies that the customer has an unreviewed `Completed` booking for that exact `listingId`, preventing reviews from property owners, unbooked customers, unrelated listings, or duplicate submissions for the same booking (`409`).

---

## API Overview

| Group | Method & Path | Access | Description |
|---|---|---|---|
| Health | `GET /api/health` | Public | Server health check |
| Auth | `POST /api/auth/register` | Public | Register customer or property owner (`accountType: "admin"` -> `"host"`) |
| Auth | `POST /api/auth/login` | Public | Authenticate user and return JWT |
| Auth | `GET /api/auth/me` | Protected | Fetch current user profile and wishlist |
| Auth | `PATCH /api/auth/profile` | Protected | Update profile details |
| Auth | `PATCH /api/auth/password` | Protected | Change account password |
| Auth | `POST /api/auth/wishlist/:listingId` | Protected | Toggle property in wishlist |
| Auth | `POST /api/auth/wishlist/sync` | Protected | Merge local wishlist IDs into account |
| Listings | `GET /api/listings` | Public | Search/filter active listings (category, query, maxPrice, dates, guests) |
| Listings | `GET /api/listings/:id` | Public | Get property details and confirmed future `bookedDates` |
| Bookings | `POST /api/bookings` | Customer (`403` for host) | Atomically validate availability and create booking |
| Bookings | `GET /api/bookings` | Protected | Fetch current user's bookings |
| Bookings | `DELETE /api/bookings/:id` | Protected (owner of booking) | Cancel a confirmed booking |
| Reviews | `GET /api/reviews/:listingId` | Public | Get visible reviews for a property |
| Reviews | `POST /api/reviews/:listingId` | Customer with `Completed` booking | Submit verified review for an unreviewed completed stay |
| Admin | `GET /api/admin/verify` | Host | Verify property-owner session |
| Admin | `GET /api/admin/dashboard` | Host | Owner dashboard stats & recent activity |
| Admin | `POST /api/admin/uploads/images` | Host | Upload up to 10 property images |
| Admin | `DELETE /api/admin/uploads/images` | Host | Delete an uploaded image asset |
| Admin | `GET/POST /api/admin/listings` | Host | List or create owner properties |
| Admin | `GET/PATCH/DELETE /api/admin/listings/:id` | Host | View, update, or deactivate/delete owned property |
| Admin | `GET /api/admin/bookings` | Host | List reservations for owned properties |
| Admin | `GET /api/admin/bookings/:id` | Host | View reservation details and price breakdown |
| Admin | `PATCH /api/admin/bookings/:id/status` | Host | Cancel a confirmed reservation |
| Admin | `GET /api/admin/guests` | Host | View aggregated guests across owned stays |
| Admin | `GET /api/admin/reviews` | Host | View reviews across owned properties |

---

## Testing Commands

### Backend Syntax Checks

```bash
cd backend
node --check server.js
node --check src/routes/bookingRoutes.js
node --check src/routes/reviewRoutes.js
node --check src/controllers/bookingController.js
node --check src/controllers/reviewController.js
node --check src/utils/seed.js
```

### Frontend Linting

```bash
cd frontend
npm run lint
```

### API & Integration Verification
Start the backend (`cd backend && npm run dev`) and verify `/api/health`, role-restricted booking and review endpoints, and concurrent `POST /api/bookings` calls against MongoDB.

---

## Production Build Instructions

Build the optimized frontend bundle:

```bash
cd frontend
npm run build
```

This generates static production assets in `frontend/dist/`. You can preview the built frontend locally with:

```bash
cd frontend
npm run preview
```

For backend production execution:

```bash
cd backend
npm start
```

---

## Current Limitations

- **No Payment Gateway:** Online payments are not processed; bookings default to `paymentStatus: "Pending"` (`PayAtProperty` / `DemoReservation`).
- **Completed Booking Transitions:** Booking completion (`status: "Completed"`) is stored in the `Booking` model, but there is currently no automated post-checkout scheduler or owner UI button to transition `Confirmed` bookings to `Completed`.
- **Single-Process Lock Fallback:** Multi-node concurrency protection requires a MongoDB replica set (such as MongoDB Atlas); standalone MongoDB deployments fall back to an in-process per-listing lock.

---

## Author

**Nimisha Priyadarshi**  
GitHub Repository: https://github.com/priyadarshinimisha12-alt/Airbnb-Clone

## Disclaimer

This project is developed for educational purposes and is inspired by Airbnb's accommodation booking platform. It is an independent project and is not affiliated with or officially associated with Airbnb, Inc.
