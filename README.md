# 🎯 CareerTrack — Student Placement & Career Management Platform

A full-stack **MERN** application that gives students one centralized place to manage job applications, browse jobs/internships/hackathons, compare resumes with opportunity requirements, and explore administrator-published interview questions.

---

## 📌 Project Overview

Students juggle spreadsheets, bookmarks, email drafts and notes across multiple platforms to manage placements. CareerTrack solves this with a single, secure, role-based platform:

| Role        | What they do                                                                                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Student** | Register/login, manage applications, browse opportunities, check resume job-fit, view and expand preparation questions, edit profile |
| **Admin**   | Login, view platform stats, manage students and opportunities, publish/delete preparation questions, review applications |

## 🛠️ Technologies

**Frontend:** React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts
**Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, express-validator, dotenv, cors, helmet, express-rate-limit
**Database:** MongoDB Atlas (`careertrack` database)
**Testing:** Jest, Supertest (against an in-memory MongoDB)

## 🏗️ Architecture

```
React SPA (Vite + Tailwind)
        │  Axios (JWT bearer, interceptors)
        ▼
Express REST API  ──►  routes → controllers → services → Mongoose models
   │  helmet, cors, rate-limit, express-validator, centralized error handler
   ▼
MongoDB Atlas (database: careertrack)
```

## 📁 Folder Structure

```
careertrack/
├── backend/
│   ├── config/          db.js (Atlas connection + graceful shutdown), logger.js
│   ├── controllers/     auth, applications, opportunities, skills, interviews, preparation, profile, analytics, admin
│   ├── models/          User, Application, Opportunity, Skill, Interview, PreparationTask
│   ├── routes/          one router per resource
│   ├── middleware/      auth (JWT + RBAC), errorHandler, notFound, validate, rateLimiter
│   ├── services/        authService, analyticsService (aggregation pipelines)
│   ├── utils/           AppError, generateToken, pagination, seedAdmin
│   ├── tests/           Jest/Supertest suites
│   ├── app.js           Express app (all middleware + routes)
│   └── server.js        boots only after successful DB connection
├── frontend/
│   └── src/
│       ├── components/  ProtectedRoute, ApplicationTable, ApplicationForm, OpportunityForm,
│       │                ui/ (DashboardCard, StatusBadge, SearchBar, FilterDropdown, ProgressCard,
│       │                LoadingSpinner, ConfirmationModal, EmptyState, ErrorMessage, Toast)
│       ├── layouts/     Sidebar, Navbar, DashboardLayout
│       ├── context/     AuthContext (login/register/logout/session restore)
│       ├── hooks/       useApiData
│       ├── pages/       public/student pages + admin/ management pages
│       └── services/    api.js (interceptors), authService, dataService
├── .env.example
├── .gitignore
├── README.md
├── CODE0_USAGE.md
└── TESTING_REPORT.md
```

## 🗄️ Database Schema

| Model               | Key fields                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **User**            | fullName, email (unique), password (bcrypt, select:false), role (student/admin), phone, collegeName, degree, department, graduationYear, cgpa, githubUrl, linkedinUrl, portfolioUrl, resume PDF filename/path |
| **Application**     | userId→User, companyName, jobTitle, jobDescription, location, salary, employmentType (Job/Internship/Hackathon), requiredSkills[], resume PDF path, applicationDate, status, adminReview |
| **Opportunity**     | companyName, jobTitle, description, requiredSkills[], eligibility, location, salary, employmentType, applicationDeadline, timeline, isPublished, createdBy→User                                                                    |
| **Skill**           | userId→User, skillName (unique per user), category (7 options), proficiency (4 levels), learningStatus (3 states)                                                                                                                    |
| **Interview**       | userId→User, companyName, jobTitle, interviewRound, interviewDate, interviewTime (HH:MM), interviewMode, meetingLink, location, status, notes                                                                                        |
| **PreparationTask** | userId→User (admin creator), createdByRole, title, category, question details, companyName, questionYear, questionDate, notes                                                                                                       |

## 🔌 API Endpoints

### Auth

| Method | Endpoint             | Access                                |
| ------ | -------------------- | ------------------------------------- |
| POST   | `/api/auth/register` | Public (always creates a **student**) |
| POST   | `/api/auth/login`    | Public (student or admin)             |
| GET    | `/api/auth/me`       | Private                               |
| POST   | `/api/auth/logout`   | Private                               |

### Applications (student-owned)

`GET/POST /api/applications` · `GET/PUT/DELETE /api/applications/:id` — supports `?search=&status=&type=&sort=&page=&limit=`

### Opportunities

`GET /api/opportunities`, `GET /api/opportunities/:id` (any authenticated user) · `POST/PUT/DELETE` (**admin only**)

### Preparation Questions (admin-managed)

`GET /api/preparation` — authenticated students/admins can read questions published by admins.
`POST /api/preparation` · `PUT/DELETE /api/preparation/:id` — **admin only**.
Previous-year questions require both the year and date asked.

### Profile & Analytics

`GET/PUT /api/profile` · `GET /api/analytics/dashboard` · `GET /api/analytics/applications` · `GET /api/analytics/progress`

### Admin (role-restricted)

`GET /api/admin/students` · `GET /api/admin/dashboard` · `GET /api/admin/applications`

All analytics use **real MongoDB aggregation pipelines** — no hardcoded numbers.

## 🚀 Installation

```bash
git clone <your-repo-url> careertrack
cd careertrack
```

**Backend**

```bash
cd backend
npm install
cp ../.env.example .env      # then fill in your Atlas credentials
npm run dev                  # http://localhost:5000
```

**Frontend** (new terminal)

```bash
cd frontend
npm install
npm run dev                  # http://localhost:5173 (proxies /api → :5000)
```

**Create the admin account** (credentials come only from env vars — never hardcoded):

```bash
cd backend
# set ADMIN_EMAIL / ADMIN_PASSWORD in backend/.env first
npm run seed:admin
```

## 🔐 Environment Configuration

Copy `.env.example` → `backend/.env` and fill in:

```
MONGODB_USERNAME, MONGODB_PASSWORD, MONGODB_URI   # your existing Atlas cluster
PORT=5000
NODE_ENV=development
JWT_SECRET=<long random string>
CLIENT_URL=http://localhost:5173
```

The database name is forced to `careertrack` in `backend/config/db.js` via `mongoose.connect(uri, { dbName: 'careertrack' })`.

> ⚠️ `.env` is git-ignored. Never commit credentials; rotate the Atlas password if it was ever exposed.

## ▶️ Execution

| Task                  | Command                            |
| --------------------- | ---------------------------------- |
| Backend dev (nodemon) | `cd backend && npm run dev`        |
| Backend prod          | `cd backend && npm start`          |
| Frontend dev          | `cd frontend && npm run dev`       |
| Frontend prod build   | `cd frontend && npm run build`     |
| Frontend preview      | `cd frontend && npm run preview`   |
| Backend tests         | `cd backend && npm test`           |
| Seed admin            | `cd backend && npm run seed:admin` |

## 🧪 Testing

63 automated tests (Jest + Supertest, in-memory MongoDB) cover registration, login, invalid credentials, duplicate email, protected routes, admin authorization, full CRUD on all resources, search/filter, pagination, analytics aggregations, cross-user access prevention, invalid input, and invalid ObjectIds. Full results: **[TESTING_REPORT.md](TESTING_REPORT.md)**.

## ✅ Final Audit

- Backend: 6 Jest/Supertest suites passed, 63/63 tests.
- Frontend: Vite production build passed; 2270 modules transformed.
- Database: MongoDB Atlas connection verified for the `careertrack` database.
- Server smoke check: `GET /api/health` returned HTTP 200 with `status: ok`.
- Deployment configs: `backend/render.yaml` for Render and `frontend/vercel.json` for Vercel are present.
- Registration: frontend now submits and backend validates `confirmPassword`.
- Admin/student separation: admin student management imports its UI state correctly; student opportunity views exclude drafts.

## 📸 Screenshots

Add screenshots to `frontend/screenshots/` and reference them here, e.g.:

```
![Dashboard](frontend/screenshots/dashboard.png)
```

## 🎬 Demonstration Link

_Add your deployed URL or demo video link here once available._

## 🤖 Code0 Usage

Documented development activities and verification notes: **[CODE0_USAGE.md](CODE0_USAGE.md)**.

## ⚠️ Known Limitations

- Email verification and password-reset flows are not implemented.
- No file upload for resumes — resume is stored as a URL.
- Admin accounts can only be created via the seed script (by design).
- The notifications bell in the navbar is a placeholder.
- Single JWT expiry (7 days); no refresh-token rotation.

## 🔮 Future Improvements

- Refresh tokens + token rotation, email verification, password reset.
- Resume file upload (S3/Cloudinary) and PDF parsing.
- Real-time notifications (WebSocket) for new opportunities.
- Resume score / ATS keyword matching against opportunity requirements.
- Department-level placement reports and CSV export for admins.

## 🚢 Deployment

| Piece    | Target                   | Notes                                                                        |
| -------- | ------------------------ | ---------------------------------------------------------------------------- |
| Frontend | Vercel                   | Set `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`              |
| Backend  | Render                   | Set all env vars from `.env.example`; build `npm install`, start `npm start` |
| Database | MongoDB Atlas (existing) | Allow Render outbound IPs (0.0.0.0/0 or provider IPs)                        |

---

© 2026 CareerTrack
