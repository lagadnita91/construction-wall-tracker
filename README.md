# Construction & Wall Progress Tracking Mobile App (`construction-wall-tracker`)

Full-featured React Native (Expo) mobile application + Node.js/Express/TypeScript backend + MySQL 8 schema & seed data for **Admin (Owner)** and **Site Supervisors**, keeping `mobile/` and `backend/` folders and implementing all multi-site, plan mapping, wall progress, attendance, scheduler, and WhatsApp features.

## Folder Structure
- `mobile/`: React Native (Expo) mobile app (`components/`, `pages/`, `modules/{dashboard,sites,workers,drawings,wall-progress,attendance,reports}`, `services/`, `App.tsx`, `main.tsx`).
- `backend/`: Node.js + Express + TypeScript REST API (`src/{config,controllers,routes,middleware,services,models,utils,index.ts}`, `uploads/`, `.env.example`, `package.json`).
- `database/schema.sql` & `database/seed.sql`: MySQL 8 database schema and seed data.

## Quick Start
1. **Backend**:
   ```bash
   cd backend
   copy .env.example .env
   npm install
   npm run dev
   ```
2. **Mobile App (Expo)**:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
   - On Android Emulator, default API URL is `http://10.0.2.2:5000/api`.
   - On a physical phone with Expo Go, set `EXPO_PUBLIC_API_BASE=http://<YOUR_PC_LAN_IP>:5000/api` before running `npx expo start`.

## Demo Credentials (Password: `Admin@123`)
- **Admin (Owner — All Sites):** `admin@construction.in`
- **Site 1 Supervisor:** `sup1@construction.in`
- **Site 2 Supervisor:** `sup2@construction.in`
