# Changelog

All notable changes to the Hintro Meeting Intelligence Service.

## [1.0.0] — 2026-06-06

### Added

#### Phase 1 — Foundation & Tooling
- Project setup with Express 5 + TypeScript
- All dependencies installed (Prisma, JWT, bcrypt, Gemini SDK, Slack, Winston, Zod, Swagger)
- TypeScript configuration for Node.js backend
- Environment variables configuration (`.env` + `.env.example`)

#### Phase 2 — Database
- Prisma schema with 6 models: User, Meeting, Analysis, ActionItem, Citation, ReminderHistory
- ActionItemStatus enum (PENDING, IN_PROGRESS, COMPLETED) — OVERDUE is computed
- UUID primary keys, proper foreign keys, indexes

#### Phase 3 — Middleware & Utilities
- TraceId middleware (reads header or generates UUID)
- JWT auth middleware
- Global error handler
- Request logger
- Winston structured logging (console + file transports)
- Standardized response helpers (`sendSuccess`, `sendError`)
- Custom error hierarchy (AppError, ValidationError, NotFoundError, etc.)
- BaseDto abstract class matching UML diagram

#### Phase 4 — Auth Module
- `POST /auth/register` — user registration with bcrypt password hashing
- `POST /auth/login` — JWT token generation

#### Phase 5 — Meetings Module
- `POST /api/meetings` — create meeting with transcript
- `GET /api/meetings` — list meetings (paginated)
- `GET /api/meetings/:id` — get single meeting with analysis + action items
- `POST /api/meetings/:id/analyze` — trigger AI analysis

#### Phase 6 — AI Analysis Module
- Gemini integration with JSON output mode
- Grounded prompt with anti-hallucination rules
- Citation validation (timestamp + speaker cross-referencing)
- Hallucinated item removal
- Transactional persistence of analysis + citations + action items

#### Phase 7 — Action Items Module
- `POST /api/action-items` — manual creation
- `GET /api/action-items` — filtered listing (status, assignee, meetingId)
- `PATCH /api/action-items/:id/status` — status update
- `GET /api/action-items/overdue` — computed overdue items

#### Phase 8 — Scheduler & Notifications
- node-cron scheduler (configurable interval)
- NotificationService with audit logging
- Slack integration via Incoming Webhook
- IExternalIntegration interface for extensibility

#### Phase 9 — Swagger / API Docs
- OpenAPI 3.0 specification
- Swagger UI at `/api-docs`
- All endpoints documented with JSDoc annotations

#### Phase 10 — Utility Endpoints
- `GET /health` — health check
- `GET /api/evaluation` — candidate metadata
- 404 catch-all with trace ID

#### Phase 11 — Documentation
- README.md — setup and API reference
- DECISIONS.md — technical decision rationale
- AI_APPROACH.md — prompt design and hallucination prevention
- TESTING.md — manual test scenarios and edge cases
- CHANGELOG.md — this file
- CHECKLIST.md — assignment rubric alignment
