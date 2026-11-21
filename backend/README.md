# BuildTrack Backend

Construction Site & Workforce Management System — production-ready REST API.

## Stack

Node.js · TypeScript (strict) · Express · PostgreSQL · Prisma · JWT · Zod · bcrypt · Helmet · CORS · express-rate-limit · Multer · Vitest · Swagger/OpenAPI

## Current progress

- [x] Step 1 — Initialize the Node.js and TypeScript project
- [x] Step 2 — Install and configure dependencies
- [x] Step 3 — Configure PostgreSQL and Prisma
- [x] Step 4 — Design database models
- [x] Step 5 — Migrations and seed data
- [x] Step 6 — Authentication
- [x] Step 7 — Role-based access control
- [x] Step 8 — User management
- [x] Step 9 — Project and site management
- [x] Step 10 — Workforce management
- [x] Step 11 — Attendance and task management
- [x] Step 12 — Payroll and payments
- [x] Step 13 — Equipment and materials
- [x] Step 14 — Reports and audit logs
- [x] Step 15 — Tests
- [x] Step 16 — API documentation
- [x] Step 17 — Frontend integration preparation
- [ ] Step 8 — User management
- [ ] Step 9 — Project and site management
- [ ] Step 10 — Workforce management
- [ ] Step 11 — Attendance and task management
- [ ] Step 12 — Payroll and payments
- [ ] Step 13 — Equipment and materials
- [ ] Step 14 — Reports and audit logs
- [ ] Step 15 — Tests
- [ ] Step 16 — API documentation
- [ ] Step 17 — Frontend integration preparation

## Step 1 quick check

```powershell
node -e "JSON.parse(require('fs').readFileSync('package.json','utf8')); JSON.parse(require('fs').readFileSync('tsconfig.json','utf8')); console.log('Config JSON valid')"
```

Dependencies are intentionally not installed until Step 2, so `npm run dev` will not work yet.
