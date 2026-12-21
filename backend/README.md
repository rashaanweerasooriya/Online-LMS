# Online-LMS Backend

Node.js + Express.js + MySQL + Prisma REST API following the Common Backend Architecture standard.

## Setup
1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in your local MySQL credentials.
4. `npx prisma generate`
5. `npm run dev`

## Health Check
- `GET http://localhost:5000/api/v1/health`