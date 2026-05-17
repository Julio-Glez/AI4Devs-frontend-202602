# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LTI (Talent Tracking System) — a full-stack ATS application with a React frontend and Express/Node.js backend for managing candidates, positions, and interviews.

## Commands

### Frontend (`frontend/`)
```bash
npm start          # Dev server on http://localhost:3000
npm run build      # Production build
npm test           # Run tests with Jest
```

### Backend (`backend/`)
```bash
npm run dev        # Dev server with ts-node-dev on http://localhost:3010
npm run build      # Compile TypeScript to dist/
npm test           # Run Jest tests
npm run start:prod # Build and start production server
```

### Database
```bash
docker-compose up -d            # Start PostgreSQL on port 5432
npx prisma migrate dev          # Run migrations
npx prisma generate             # Regenerate Prisma client
ts-node prisma/seed.ts          # Seed database
```

### Running a single test (backend)
```bash
npx jest --testPathPattern=candidateService
```

## Architecture

### Frontend (`frontend/src/`)
React 18 SPA with TypeScript. Three routes defined in `App.tsx`:
- `/` → `RecruiterDashboard` — landing dashboard
- `/add-candidate` → `AddCandidateForm` — multi-field candidate creation form with CV upload
- `/positions` → `Positions` — position listing (currently mock data)

API calls are centralized in `services/candidateService.js` using axios, targeting the backend at `http://localhost:3010`.

> Note: both `App.js` and `App.tsx` exist — `App.tsx` is the active file; `App.js` is a legacy leftover.

### Backend (`backend/src/`)
Clean Architecture with four layers:
- **Presentation** (`presentation/controllers/`) — HTTP request/response handling
- **Application** (`application/services/`) — business logic; also holds service unit tests
- **Domain** (`domain/models/`) — entity classes: `Candidate`, `Position`, `Application`, `Interview`, `InterviewFlow`, `Resume`, etc.
- **Infrastructure** — Prisma-based database access

Routes are registered in `routes/candidateRoutes.ts` and `routes/positionRoutes.ts`, then mounted in `src/index.ts`.

File uploads use multer; the `/upload` endpoint accepts CV files.

### Database
PostgreSQL via Prisma ORM. Schema lives in `prisma/schema.prisma`. Full data model documentation: `backend/ModeloDatos.md`.

### Ports
| Service    | Port  |
|------------|-------|
| Frontend   | 3000  |
| Backend    | 3010  |
| PostgreSQL | 5432  |

## Key Files

- `backend/api-spec.yaml` — OpenAPI/Swagger spec for all endpoints
- `backend/ManifestoBuenasPracticas.md` — backend coding conventions (Spanish)
- `docker-compose.yml` — PostgreSQL service config
- `.env` — database credentials (`DATABASE_URL`, `DB_USER`, `DB_PASSWORD`, etc.)
