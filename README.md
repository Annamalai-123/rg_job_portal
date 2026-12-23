# Rg_job__Portal

An internal role-based Job Portal built with the MERN stack (**MongoDB, Express, React, Node.js**) for managing design teams, onboarding designers, assigning design jobs, and tracking task progress.

---

## Tech Stack

- **Frontend:** React (JSX), Vite, React Router DOM, Axios, CSS
- **Backend:** Node.js, Express 5, Mongoose, MongoDB Atlas
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`, role-based middleware (`ADMIN`, `DESIGNER`)

---

## Features

### Authentication & Role-Based Access
- Unified login (`POST /api/auth/login`) for both **Admins** and **Designers**
- JWT stored in `sessionStorage` with automatic Axios `Bearer` token attachment
- Protected frontend routes blocking unauthenticated users and cross-role access (`/admin/dashboard` vs `/designer/dashboard`)
- Server-side JWT verification and role/ownership enforcement on every protected API endpoint

### Admin Capabilities (`/admin/dashboard`)
- **Designer Management:** Invite/create new Designer accounts (`INVITED` status) and view all designers with live status badges (`INVITED`, `ACTIVE`, `INACTIVE`)
- **Job Creation & Assignment:** Create jobs with title, description, priority (`LOW`, `MEDIUM`, `HIGH`), optional due date, and assign directly to a designer
- **Job Tracking:** View all assigned jobs and monitor status updates from designers

### Designer Capabilities (`/designer/dashboard`)
- **Account Activation (`/set-password`):** Invited designers set their initial password (minimum 8 characters) to activate their account
- **Assigned Jobs View:** View only jobs assigned to the logged-in designer
- **Status Updates:** Update job status (`PENDING` → `IN_PROGRESS` → `COMPLETED`) in real time

---

## Project Structure

```text
regin_job_portel/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                      # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js          # Admin seeding & login
│   │   │   ├── designerAuthController.js  # Invited designer password setup
│   │   │   ├── designerController.js      # Create & list designers
│   │   │   └── jobController.js           # Create, list, & update job status
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js          # JWT verification (authenticateToken)
│   │   │   └── roleMiddleware.js          # Role guard (requireRole)
│   │   ├── models/
│   │   │   ├── User.js                    # User schema (ADMIN / DESIGNER)
│   │   │   └── Job.js                     # Job schema
│   │   └── routes/
│   │       ├── authRoutes.js              # /api/auth/*
│   │       ├── designerRoutes.js          # /api/designers/*
│   │       └── jobRoutes.js               # /api/jobs/*
│   ├── .env.example
│   ├── package.json
│   └── server.js                          # Express app entry point
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── AssignedJobs.jsx           # Designer job table & status updater
    │   │   ├── DesignerManagement.jsx     # Admin add & list designers
    │   │   ├── JobManagement.jsx          # Admin create/assign & list jobs
    │   │   └── ProtectedRoute.jsx         # Auth & role route guard
    │   ├── context/
    │   │   └── AuthContext.jsx            # Shared auth state + sessionStorage sync
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx         # /admin/dashboard
    │   │   ├── DesignerDashboard.jsx      # /designer/dashboard
    │   │   ├── Dashboard.css
    │   │   ├── Login.jsx                  # /login
    │   │   ├── Login.css
    │   │   └── SetPassword.jsx            # /set-password
    │   ├── services/
    │   │   ├── api.js                     # Axios instance + Bearer token interceptor
    │   │   ├── authService.js             # Login, set-password, & role redirect helpers
    │   │   ├── designerService.js         # Designer API calls
    │   │   └── jobService.js              # Job API calls
    │   ├── App.jsx                        # React Router configuration
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

---

## Getting Started

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd regin_job_portel
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (refer to `.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1d
```

Start the backend server:
```bash
npm run dev
```
*(Or `npm start` to run without `nodemon`.)*
The API runs on `http://localhost:5000`.

### 3. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173` (or the port shown by Vite).

---

## Initial Usage Flow

1. **Seed the First Admin (One-Time Setup):**
   Send a `POST` request to `http://localhost:5000/api/auth/seed-admin` with:
   ```json
   {
     "name": "Admin User",
     "email": "admin@company.com",
     "password": "yourStrongPassword"
   }
   ```
2. **Admin Login & Designer Creation:**
   - Sign in at `http://localhost:5173/login` as the Admin.
   - Use **Add Designer** to create a designer (initial status: `INVITED`).
3. **Designer Activation & Login:**
   - On `/login`, click **Set your password** (`/set-password`).
   - Enter the invited email and choose an 8+ character password to flip the account status to `ACTIVE`.
   - Sign in at `/login` to access `/designer/dashboard`.
4. **Job Assignment & Tracking:**
   - Admin creates and assigns a job under **Create & Assign Job**.
   - Designer views the job under **My Assigned Jobs** and updates its status (`Pending` → `In Progress` → `Completed`).

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/seed-admin` | Public (One-time) | Create initial Admin account |
| `POST` | `/api/auth/login` | Public | Authenticate Admin or Active Designer, returns JWT |
| `POST` | `/api/auth/designer/set-password` | Public (Dev MVP) | Set password for an `INVITED` Designer and activate account |

### Designers (`/api/designers`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/designers` | `ADMIN` | List all Designer accounts |
| `POST` | `/api/designers` | `ADMIN` | Create a new Designer (`status: "INVITED"`) |

### Jobs (`/api/jobs`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/jobs` | `ADMIN`, `DESIGNER` | Admin gets all jobs; Designer gets only their assigned jobs |
| `POST` | `/api/jobs` | `ADMIN` | Create and assign a job to a Designer |
| `PATCH` | `/api/jobs/:id/status` | `ADMIN`, `DESIGNER` | Update job status (`PENDING`, `IN_PROGRESS`, `COMPLETED`) |
