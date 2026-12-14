# Online Learning Management System (Online-LMS)

A full-stack Online Learning Management System supporting **Administrator**, **Instructor**, and **Student** portals with role-based access control, course management, live classes, assessments, analytics, and certifications.

---

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS v4, React Router, Axios, Lucide React, Recharts
- **Backend:** *(Upcoming in `backend/`)*

---

## Repository Structure

```text
Online-LMS/
├── backend/                       # Backend API (upcoming)
├── frontend/                      # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/            # Base company UI library components
│   │   │   └── project-specific/  # LMS shared components (NotificationDropdown, ConfirmModal, ErrorBoundary, etc.)
│   │   ├── context/               # AuthContext (JWT session & role state)
│   │   ├── layouts/               # AuthLayout & 3-role DashboardLayout
│   │   ├── pages/
│   │   │   ├── auth/              # Login, Register, VerifyEmail, Forgot/Reset Password
│   │   │   ├── admin/             # Admin portal modules
│   │   │   ├── learning/          # Courses, modules, catalogue, enrollments, live classes & attendance
│   │   │   └── assessment/        # Quizzes, assignments, grading, progress, certificates, forums & reports
│   │   ├── routes/                # AppRoutes, ProtectedRoute, adminRoutes, learningRoutes, assessmentRoutes
│   │   ├── services/              # api.js + module service files
│   │   └── styles/                # global.css, colors.css, typography.css
│   └── .env.example
└── README.md
```

---

## Module Folder Guidelines

To avoid merge conflicts, keep all feature changes inside your assigned module folders and route/service files:

| Module Area | Assigned Folders & Files |
| :--- | :--- |
| **Auth & Admin Modules** | `src/pages/auth/`, `src/pages/admin/`, `src/routes/adminRoutes.jsx`, `src/services/adminService.js`, `src/layouts/`, `src/components/project-specific/` |
| **Learning Modules** | `src/pages/learning/`, `src/routes/learningRoutes.jsx`, `src/services/learningService.js` |
| **Assessment & Analytics Modules** | `src/pages/assessment/`, `src/routes/assessmentRoutes.jsx`, `src/services/assessmentService.js` |

---

## Local Setup (Frontend)

```powershell
# 1. Clone the repository
git clone [https://github.com/rashaanweerasooriya/Online-LMS.git](https://github.com/rashaanweerasooriya/Online-LMS.git)
cd Online-LMS

# 2. Switch to develop and create your own working branch
git checkout develop
git checkout -b dev-<your-name>

# 3. Install dependencies and configure environment variables
cd frontend
copy .env.example .env
npm install

# 4. Start the development server
npm run dev
```

Open **`http://localhost:5173`** in your browser.  
*(While backend APIs are offline, use the **Quick Role Preview** buttons on `/login` or the top-right user dropdown to switch between Admin, Instructor, and Student portals.)*

---

## Git Workflow

1. **Create your own branch** from `develop` (e.g., `dev-<your-name>`).
2. **Never push directly to `main` and never open a Pull Request directly to `main`.**
3. Commit your changes only within your assigned module files.
4. Before opening a Pull Request, sync your branch with the latest `develop`:
   ```powershell
   git checkout develop
   git pull origin develop
   git checkout dev-<your-name>
   git merge develop
   git push origin dev-<your-name>
   ```
5. Open a **Pull Request** on GitHub from your personal branch (`dev-<your-name>`) into **`develop`** only.