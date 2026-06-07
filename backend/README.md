# Hintro — Meeting Intelligence Service

AI-powered backend for analyzing meeting transcripts, extracting action items, and sending overdue reminders.

## 🏗️ Tech Stack

| Component | Technology |
|---|---|
| **Runtime** | Node.js + TypeScript |
| **Framework** | Express 5 |
| **Database** | MySQL + Prisma ORM |
| **AI** | Google Gemini 2.0 Flash |
| **Auth** | JWT (jsonwebtoken + bcryptjs) |
| **Scheduler** | node-cron |
| **Integration** | Slack Incoming Webhook |
| **Logging** | Winston |
| **Validation** | Zod |
| **API Docs** | Swagger / OpenAPI 3.0 |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8+
- Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))

### 1. Clone & Install

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your database URL, API keys, etc.
```

### 3. Set Up Database

```bash
# Push schema to database (creates tables)
npm run db:push

# Or use migrations for production
npm run db:migrate
```

### 4. Run Development Server

```bash
npm run dev
```

The server starts at `http://localhost:3000`.

### 5. Explore the API

- 📚 **Swagger UI**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- ❤️ **Health Check**: [http://localhost:3000/health](http://localhost:3000/health)
- 📋 **Evaluation**: [http://localhost:3000/api/evaluation](http://localhost:3000/api/evaluation)

## 📁 Project Structure

```
src/
├── config/              # Environment, DB client, LLM client, Swagger
├── dto/                 # Zod validation schemas for request/response
├── errors/              # Custom error hierarchy (AppError, NotFoundError, etc.)
├── integrations/        # External service adapters (Slack)
├── middleware/          # traceId, auth (JWT), error handler, request logger
├── modules/
│   ├── auth/            # Register + Login (JWT)
│   ├── meetings/        # CRUD + AI analysis trigger
│   ├── analysis/        # LLM integration + citation validation
│   └── action-items/    # Manual + auto-created items, status lifecycle
├── scheduler/           # node-cron jobs + notification service
├── utils/               # Logger (Winston), response helpers
├── server.ts            # Express app setup
└── index.ts             # Entry point
```

## 🔗 API Endpoints

### Auth (Public)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login, returns JWT |

### Meetings (Protected — JWT required)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/meetings` | Create meeting + transcript |
| GET | `/api/meetings` | List all (paginated) |
| GET | `/api/meetings/:id` | Get single meeting |
| POST | `/api/meetings/:id/analyze` | Run AI analysis |

### Action Items (Protected)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/action-items` | Create manually |
| GET | `/api/action-items` | List with filters |
| PATCH | `/api/action-items/:id/status` | Update status |
| GET | `/api/action-items/overdue` | List overdue items |

### Utility (Public)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/evaluation` | Candidate metadata |
| GET | `/api-docs` | Swagger UI |

## 🤖 AI Analysis

When you call `POST /api/meetings/:id/analyze`, the service:

1. Loads the meeting transcript
2. Sends a grounded prompt to Gemini (with strict anti-hallucination rules)
3. Validates all citations — every timestamp/speaker must match the actual transcript
4. Strips any items with invalid citations
5. Persists analysis + citations + auto-created action items

See [AI_APPROACH.md](./AI_APPROACH.md) for detailed documentation.

## ⏰ Scheduler

A cron job runs every 15 minutes (configurable via `SCHEDULER_CRON`):
1. Queries overdue action items (`status != COMPLETED AND dueDate < NOW()`)
2. Sends Slack notifications for each
3. Writes audit records to `reminder_history`

## 📝 Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | MySQL connection string | — |
| `JWT_SECRET` | Secret for signing JWTs | — |
| `JWT_EXPIRES_IN` | JWT expiry duration | `7d` |
| `GEMINI_API_KEY` | Google Gemini API key | — |
| `SLACK_WEBHOOK_URL` | Slack Incoming Webhook URL | — |
| `SCHEDULER_CRON` | Cron expression for reminders | `*/15 * * * *` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
