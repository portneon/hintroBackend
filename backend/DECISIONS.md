# Technical Decisions

This document captures the key architectural and technology decisions made for the Hintro Meeting Intelligence Service.

---

## Database: MySQL + Prisma ORM

**Decision**: Use MySQL as the relational database with Prisma as the ORM.

**Rationale**:
- MySQL is widely deployed, well-understood, and performs well for structured meeting data
- Prisma provides type-safe queries with auto-generated TypeScript types
- Prisma Migrate handles schema evolution cleanly
- JSON column support in MySQL stores transcript and analysis data without additional tables

**Alternatives considered**: PostgreSQL (slightly better JSON support but MySQL is more commonly available), SQLite (too limited for production), MongoDB (not ideal for relational meeting→analysis→action-item chains).

---

## Authentication: JWT (jsonwebtoken + bcryptjs)

**Decision**: Stateless JWT authentication with bcrypt password hashing.

**Rationale**:
- Stateless — no session store or Redis needed
- Industry standard for REST APIs
- bcrypt with 12 rounds provides strong password hashing
- Token includes userId and email for efficient middleware checks

**Trade-offs**: JWTs can't be revoked without a blocklist. Acceptable for this use case — token expiry (7d) provides a natural rotation window.

---

## AI Provider: Google Gemini (gemini-2.0-flash)

**Decision**: Use Google Gemini with JSON output mode for meeting analysis.

**Rationale**:
- Free tier is generous enough for development and evaluation
- JSON output mode ensures structured responses without parsing issues
- Low temperature (0.2) reduces variability
- Fast inference with the Flash model

**Hallucination prevention**: See [AI_APPROACH.md](./AI_APPROACH.md) for the multi-layer strategy.

---

## Validation: Zod

**Decision**: Use Zod for request validation at the controller layer.

**Rationale**:
- TypeScript-native schema validation with type inference
- Generates detailed, human-readable error messages
- Zero-dependency, lightweight
- The design reference shows Zod in the sequence diagram middleware

**Integration**: Each controller validates with Zod before delegating to services. Services receive pre-validated data.

---

## External Integration: Slack Webhook

**Decision**: Use Slack Incoming Webhooks for overdue reminders.

**Rationale**:
- No bot setup needed — just a webhook URL
- Works with free Slack workspaces
- Rich message formatting with Block Kit
- Follows the `IExternalIntegration` interface for easy swapping

**Extensibility**: The `IExternalIntegration` interface makes it trivial to add email (Resend/SendGrid) or other channels.

---

## Scheduler: node-cron

**Decision**: Use node-cron for periodic overdue reminder jobs.

**Rationale**:
- Lightweight, no Redis or external queue needed
- Configurable via `SCHEDULER_CRON` environment variable
- Runs in-process — suitable for single-server deployments
- Matches the assignment example (`*/15 * * * *`)

**Trade-offs**: Not distributed — if running multiple instances, reminders could duplicate. A production system would use a distributed scheduler or job queue (Bull/BullMQ).

---

## OVERDUE Status: Computed at Query Time

**Decision**: OVERDUE is never stored as an enum value in the database. It is computed dynamically.

**Rationale**:
- The design reference explicitly specifies this: "OVERDUE is detected at query time: `status != COMPLETED AND dueDate < NOW()`"
- Avoids stale data — an item is overdue the instant its due date passes
- No background job needed to update statuses
- Simplifies the status lifecycle: PENDING → IN_PROGRESS → COMPLETED

---

## Logging: Winston

**Decision**: Structured JSON logging with Winston.

**Rationale**:
- Every log line includes: `timestamp`, `traceId`, `method`, `path`, `statusCode`
- Console transport in development, file transport in production
- Consistent format makes logs grep-able and parseable
- Trace ID correlation across request lifecycle

---

## Error Handling: Custom Error Hierarchy

**Decision**: All application errors extend `AppError` with `statusCode` and `code` properties.

**Rationale**:
- Single global error handler maps error types to HTTP responses
- Consistent response format: `{ traceId, success: false, error: { code, message, details? } }`
- Operational vs. programmer errors distinguished via `isOperational` flag
- Error types: `ValidationError` (400), `UnauthorizedError` (401), `NotFoundError` (404), `ConflictError` (409), `InternalError` (500)
