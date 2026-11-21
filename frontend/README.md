# BuildTrack Frontend

React + TypeScript + Vite frontend for the BuildTrack Construction Site & Workforce Management System.

## Setup

```powershell
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:5173`.

## Backend

Ensure the backend is running at `http://localhost:4000`. Set `VITE_API_URL` in `.env` if different.

## Structure

```
src/
  components/   Sidebar, Header, DashboardCard, ProtectedRoute
  pages/        Login, ForgotPassword, Dashboard
  services/     api (axios), auth
  context/      AuthContext
  types/        shared types
  styles/       global.css
```

## Step 1 delivered

- Project setup (Vite + React + TS)
- Login page (validation, show/hide password, loading/error states)
- Forgot password page
- Role-based dashboard layout with sidebar navigation
- Dashboard overview with stat cards

## Next steps

- Worker management
- Attendance
- Tasks
- Working hours / overtime
- Payments & payroll
- Sites, reports, audit logs, user management, settings
