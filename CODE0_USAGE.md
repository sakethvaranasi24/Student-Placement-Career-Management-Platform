# Code0 Usage Documentation

This document records how the Code0 AI coding assistant was used during the development of CareerTrack, what was independently verified, and what was corrected. All activities below correspond to real work performed in this repository.

---

## Activity 1: Project Architecture & Scaffold

- **Task:** Design the MERN architecture, folder structure, and configuration (Vite frontend, Express backend, npm scripts, Tailwind setup).
- **Actual Code0 prompt:** _"Create a complete MERN project named CareerTrack in this workspace with a backend (Express + Mongoose, modular config/controllers/models/routes/middleware/services/tests) and a Vite React frontend with Tailwind CSS. Configure npm scripts: dev, start, test for backend and dev, build, preview for frontend."_
- **How Code0 helped:** Generated the full folder tree, `package.json` files with correct dependency versions, `vite.config.js` with a dev-proxy (`/api` → port 5000), and the Tailwind/PostCSS config in one pass — saving significant setup time.
- **What I independently verified:** Ran `node --version` / `npm --version` (Node 22.19), ran `npm install` in both folders and confirmed `node_modules` resolved with no peer conflicts; confirmed `npm run build` produced a `dist/` bundle.
- **Corrections made:** Removed unused placeholder declarations the assistant had initially left in `LandingPage.jsx`; pinned the Tailwind v3 toolchain (`tailwindcss` + `postcss` + `autoprefixer`) rather than the v4 alpha to match the documented Vite plugin-free setup.
- **Final outcome:** Clean two-package workspace; frontend build passes on the first attempt.

---

## Activity 2: Backend API Development

- **Task:** Build all REST resources (auth, applications, opportunities, skills, interviews, preparation, profile, analytics, admin) with validation, RBAC, and centralized error handling.
- **Actual Code0 prompt:** _"Implement Express routes/controllers/services for auth (JWT + bcryptjs, students cannot self-register as admin), student-owned CRUD for applications/skills/interviews/preparation, admin-only opportunity management, search, filtering, pagination, and a centralized error handler with proper HTTP status codes."_
- **How Code0 helped:** Produced the layered pattern (routes → controllers → services → models), reusable pagination helper, ownership-filtered queries, and the `AppError` + single error middleware that maps Mongoose `CastError`/duplicate-key/`ValidationError` to proper status codes.
- **What I independently verified:** Read each controller to confirm ownership filters (`{ _id, userId }`) on every student-owned route; confirmed `express-validator` chains cover required fields and enum values; confirmed profile updates whitelist fields so `role` cannot be escalated.
- **Corrections made:** Fixed a duplicated `userSchema.index({ email: 1 })` (Mongoose warned about a duplicate index since the field already had `unique: true`); relaxed the auth rate-limiter only in `NODE_ENV=test` after it throttled Supertest suites.
- **Final outcome:** Full API with consistent `{ success, message, data }` envelopes; verified by the automated test suite.

---

## Activity 3: MongoDB Atlas Integration

- **Task:** Connect to the existing Atlas cluster with the `careertrack` database name, credential-safe logging, post-connection server boot, and graceful shutdown.
- **Actual Code0 prompt:** _"Create backend/config/db.js that connects with mongoose.connect(uri, { dbName: 'careertrack' }), distinguishes authentication failures from network errors without logging credentials, starts the server only after a successful connection, and implements graceful shutdown on SIGINT/SIGTERM."_
- **How Code0 helped:** Provided the connection wrapper, error mapping (`MongooseServerSelectionError` → network/IP allowlist hint, `bad auth` → credentials hint), and the shutdown handler used by `server.js`.
- **What I independently verified:** Reviewed that no URI, username, or password is ever interpolated into a log line; confirmed the server listens only inside the `start()` try-block after `connectDB()` resolves.
- **Corrections made:** No functional code corrections were needed. The Atlas credentials were added securely to the git-ignored `backend/.env`; the downloaded credential file was not committed.
- **Final outcome:** `db.js` + `server.js` boot successfully against Atlas with the `careertrack` database, and the `/api/health` smoke check responds with HTTP 200.

---

## Activity 4: React Frontend Development

- **Task:** Build the 18-page SaaS UI (deep-navy sidebar, royal-blue/teal accents) wired to the API via centralized Axios services.
- **Actual Code0 prompt:** _"Build the React pages (landing, register, login, dashboard, applications CRUD, opportunities, skills, preparation, interview scheduler, analytics with Recharts, profile, settings, admin dashboard/students/opportunities) with reusable components (Sidebar, Navbar, DashboardCard, StatusBadge, SearchBar, FilterDropdown, ProgressCard, ProtectedRoute, LoadingSpinner, ConfirmationModal, EmptyState, ErrorMessage), an AuthContext, Axios interceptors, and role-based routing."_
- **How Code0 helped:** Generated consistent page scaffolds, the request/response interceptor (token attach, 401 auto-logout, message normalization), role-aware sidebar navigation, and Recharts compositions driven only by API data.
- **What I independently verified:** Ran `npm run build` (success, 0 errors); traced each button/link to a real handler or route (no dead controls); confirmed ProtectedRoute redirects students away from `/admin` and vice versa; confirmed analytics pages render only aggregation results from `/api/analytics/*`.
- **Corrections made:** Deleted leftover unused helper functions in `LandingPage.jsx` flagged by linting; replaced a two-line placeholder feature list with the final inline array.
- **Final outcome:** Fully wired, responsive UI with no console errors reported during build.

---

## Activity 5: Debugging & Testing

- **Task:** Create and run the Jest/Supertest regression suite; debug failures to green.
- **Actual Code0 prompt:** _"Write Jest/Supertest tests covering registration, login, invalid credentials, duplicate email, protected routes, admin authorization, application CRUD, search/filter, skills, preparation, interviews, admin opportunity management, analytics aggregations, cross-user access prevention, and invalid input — running against an in-memory MongoDB."_
- **How Code0 helped:** Authored 63 test cases across 6 suites with the `mongodb-memory-server` setup/teardown harness, keeping the real Atlas cluster untouched.
- **What I independently verified:** Ran `npm test` and read the full failure output rather than trusting the summary; confirmed each assertion tested real status codes.
- **Corrections made:** Two tests in `applications.test.js` failed on first run — root cause was the auth rate limiter (max 20/15 min) exhausting inside a suite that performs ~40 auth requests. Fixed in `middleware/rateLimiter.js` by raising the cap when `NODE_ENV=test`. Also removed the duplicate email index warning in `models/User.js`. Found and fixed a registration payload bug that omitted `confirmPassword`, a missing `useState` import in the admin student page, and opportunity visibility so admins can manage drafts while students only see published openings. Re-ran: **63/63 passed**.
- **Final outcome:** Green suite documented in TESTING_REPORT.md with the exact commands and results.
