# CollegeLauncher — Backend API

Production-grade EdTech admission management platform backend.

## Tech Stack

- **Runtime**: Node.js + Express
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (access + refresh tokens)
- **Realtime**: Socket.IO
- **Storage**: AWS S3
- **Payments**: Razorpay

## Project Structure

```
college_launcher_backend/
├── app.js                  # Express app setup (CORS, middleware, routes)
├── server.js               # HTTP + Socket.IO server entry point
├── package.json
└── src/
    ├── config/             # env, db, constants, logger
    ├── middleware/         # auth, rbac, error, validate, upload
    ├── common/utils/       # response, pagination, helpers, csvUtil
    ├── shared-services/    # payment, upload, ai
    ├── socket/             # Socket.IO event handlers
    ├── routes/             # Main router (mounts all modules)
    ├── database/
    │   ├── models/         # 25+ Mongoose models
    │   └── seeders/        # DB seed script
    └── modules/
        ├── auth/           # Login, register, OTP, refresh token
        ├── super-admin/    # Platform admin panel
        ├── student/        # Student panel
        ├── college/        # College panel
        ├── counselor/      # Counselor panel
        ├── agent/          # Agent panel (referrals, leads, commissions, payouts)
        ├── finance/        # Finance panel
        └── public/         # Public endpoints (no auth)
```

## API Modules

| Module       | Base Path         | Description                              |
|-------------|-------------------|------------------------------------------|
| Auth        | `/api/auth`       | Register, login, OTP, token refresh      |
| Super Admin | `/api/super-admin`| Full platform management                 |
| Student     | `/api/student`    | Student profile, applications            |
| College     | `/api/college`    | College profile, application management  |
| Counselor   | `/api/counselor`  | Counselor dashboard, student management  |
| Agent       | `/api/agent`      | Referrals, leads, commissions, payouts   |
| Finance     | `/api/finance`    | Payments, invoices, reports              |
| Public      | `/api/public`     | College listing, search (no auth)        |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Fill in your values in .env

# 3. Seed database (creates super admin + sample data)
npm run seed

# 4. Start development server
npm run dev

# 5. Server runs on
# http://localhost:5000
# Health check: http://localhost:5000/health
```

## Authentication

All protected routes require:
```
Authorization: Bearer <jwt_token>
```

Obtain token via `POST /api/auth/login`.

## Agent Module — 24 APIs

See `CollegeLauncher_Agent_API_Docs.pdf` for full endpoint reference.

Key endpoints:
- `GET  /api/agent/dashboard`         — Full dashboard stats
- `GET  /api/agent/students`          — Referred students list
- `POST /api/agent/leads`             — Create lead
- `GET  /api/agent/commissions`       — Commission history
- `GET  /api/agent/wallet`            — Wallet balance
- `POST /api/agent/payouts/request`   — Request payout
- `GET  /api/agent/earnings`          — Earnings + TDS breakdown
