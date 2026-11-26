# CollegeLauncher Platform (Monorepo)

This repository contains the complete CollegeLauncher EdTech platform across three applications:

- `education_web/` — Public-facing Education Portal (Next.js 15, React 19, TypeScript, Tailwind CSS)
- `college_launcher_frontend/` — Admin & CRM Dashboard (Next.js 15, React 19, Tailwind CSS)
- `college_launcher_backend/` — REST API & Socket.IO Server (Node.js, Express, MongoDB / Mongoose)

---

## Prerequisites

- Node.js 18+ (recommended Node 20 LTS)
- npm
- MongoDB database (Atlas or local)

---

## Local Development Setup

### 1. Backend API (`college_launcher_backend`)

```bash
cd college_launcher_backend
npm install
cp .env.example .env
# Fill in MONGODB_URI, JWT secrets, and provider keys in .env
npm run seed
npm run dev
```

Runs by default on `http://localhost:5000` (health check: `http://localhost:5000/health`).

### 2. Public Website (`education_web`)

```bash
cd education_web
npm install
cp .env.example .env.local
npm run dev
```

Runs by default on `http://localhost:3000`.

### 3. Admin Dashboard (`college_launcher_frontend`)

```bash
cd college_launcher_frontend
npm install
cp .env.example .env.local
npx next dev -p 3001
```

Runs on `http://localhost:3001` (or `npm run dev` on port `3000` if the public website is on another port).

---

## Deployment

Each folder can be deployed independently from this single repository by setting the **Root Directory** in your hosting provider (e.g., Vercel, Render, Railway, or VPS):

- **Website:** `education_web`
- **Dashboard:** `college_launcher_frontend`
- **Backend API:** `college_launcher_backend`
