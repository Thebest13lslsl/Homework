<<<<<<< HEAD
# HomeworkAI

An AI-powered homework tracking, generation, and submission platform that integrates with Google Workspace (Classroom, Drive, Gmail, Calendar) to help students manage their academic workload. Built with React, Node.js/Express, and Claude AI.

---

## Features

HomeworkAI covers 11 feature areas:

1. **Google OAuth & Workspace Integration** -- Sign in with Google, sync assignments from Classroom, access Drive files, parse Gmail for homework details, and sync schedules with Calendar.
2. **Assignment Dashboard** -- Unified view of all assignments with filtering by status, course, type, and due date. Kanban and list views with drag-and-drop prioritization.
3. **AI-Powered Content Generation** -- Generate essays, solve math problems, produce science reports, and write code using Claude AI. Three modes: Tutor (guided help), Draft (starting point), and Full Solution.
4. **Multi-Target Submission** -- Submit completed work directly to Google Classroom, upload to Drive, or send via Gmail. Track submission status in real time.
5. **Grade Tracking & Analytics** -- Monitor grades across courses, visualize trends over time, and receive AI-powered predictions for future performance.
6. **AI Quality Scoring** -- Automatic originality and quality scoring for AI-generated content before submission. Helps students review and refine work.
7. **Smart Scheduling** -- AI-generated study schedules based on assignment deadlines, estimated difficulty, and available time. Calendar integration for automatic event creation.
8. **Study Material Generation** -- Create flashcards, practice quizzes, and study guides from assignment content using AI.
9. **Collaboration & Study Groups** -- Create or join study groups, share assignments and notes, and collaborate with classmates via invite codes.
10. **Feedback Analysis** -- Parse teacher feedback to identify themes, strengths, and areas for improvement. Sentiment analysis on grading comments.
11. **Real-Time Notifications** -- WebSocket-powered live updates for assignment changes, submission confirmations, grade postings, and sync status.

---

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Tailwind CSS 4** for styling
- **Redux Toolkit** + **Zustand** for state management
- **TanStack React Query** for server state
- **React Router 7** for navigation
- **Recharts** for data visualization
- **Framer Motion** for animations
- **Socket.IO Client** for real-time updates

### Backend
- **Node.js** with **Express 4** and TypeScript
- **Prisma ORM** with PostgreSQL
- **Mongoose** for MongoDB (analytics and audit logs)
- **IORedis** for Redis caching and sessions
- **Bull** for background job queues
- **Socket.IO** for WebSocket connections
- **Anthropic Claude SDK** for AI generation
- **Google APIs** (Classroom, Drive, Gmail, Calendar)
- **Zod** for request validation
- **Winston** for structured logging
- **Helmet** + **CORS** + **express-rate-limit** for security

### Databases
- **PostgreSQL 16** -- Primary relational data (users, assignments, submissions, grades)
- **Redis 7** -- Caching, session storage, rate limiting, Bull job queues
- **MongoDB 7** -- Audit logs and analytics snapshots

---

## Prerequisites

- **Node.js** >= 18.0.0
- **PostgreSQL** >= 16
- **Redis** >= 7
- **MongoDB** >= 7
- **npm** >= 9 or **yarn** >= 1.22
- A **Google Cloud** project with OAuth 2.0 credentials
- An **Anthropic API key** for Claude

---

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-org/HomeworkAI.git
cd HomeworkAI

# 2. Install backend dependencies
cd backend
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your database URLs, Google OAuth credentials, and Anthropic API key

# 4. Generate Prisma client and run migrations
npx prisma generate
npx prisma migrate dev --name init

# 5. Start the backend development server
npm run dev

# 6. In a new terminal, install and start the frontend
cd ../frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000` and the backend on `http://localhost:3001`.

For Docker-based setup, see the [Docker section](#running-with-docker) or `SETUP.md`.

---

## Environment Variables

Create a `.env` file in the `backend/` directory. See `backend/.env.example` for the full template.

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Backend server port | `3001` |
| `API_BASE_URL` | Backend base URL | `http://localhost:3001` |
| `FRONTEND_URL` | Frontend base URL | `http://localhost:3000` |
| `DATABASE_URL` | PostgreSQL connection string | -- |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `REDIS_PASSWORD` | Redis password (if any) | -- |
| `MONGODB_URI` | MongoDB connection string | -- |
| `JWT_SECRET` | Secret for signing access tokens | -- |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | -- |
| `JWT_EXPIRES_IN` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime | `7d` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | -- |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | -- |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL | `http://localhost:3001/api/auth/google/callback` |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | -- |
| `CLAUDE_MODEL` | Claude model identifier | `claude-opus-4-6` |
| `CLAUDE_MAX_TOKENS` | Max tokens per AI request | `4096` |
| `ENCRYPTION_KEY` | 32-byte hex key for token encryption | -- |
| `ENCRYPTION_IV` | 16-byte hex IV for token encryption | -- |
| `RATE_LIMIT_WINDOW_MS` | General rate limit window | `60000` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |
| `AI_RATE_LIMIT_WINDOW_MS` | AI endpoint rate limit window | `60000` |
| `AI_RATE_LIMIT_MAX_REQUESTS` | Max AI requests per window | `10` |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | `http://localhost:3000` |
| `LOG_LEVEL` | Logging verbosity | `info` |
| `LOG_FILE` | Log file path | `logs/app.log` |
| `BULL_QUEUE_PREFIX` | Bull queue key prefix | `homeworkai` |
| `WS_CORS_ORIGIN` | WebSocket CORS origin | `http://localhost:3000` |

---

## Google OAuth Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select an existing one.
3. Navigate to **APIs & Services > OAuth consent screen**.
   - Choose **External** user type.
   - Fill in the app name ("HomeworkAI"), support email, and developer contact.
   - Add the following scopes:
     - `openid`, `email`, `profile`
     - `https://www.googleapis.com/auth/classroom.courses.readonly`
     - `https://www.googleapis.com/auth/classroom.coursework.me`
     - `https://www.googleapis.com/auth/classroom.coursework.students`
     - `https://www.googleapis.com/auth/drive`
     - `https://www.googleapis.com/auth/drive.file`
     - `https://www.googleapis.com/auth/gmail.readonly`
     - `https://www.googleapis.com/auth/gmail.send`
     - `https://www.googleapis.com/auth/calendar`
4. Navigate to **APIs & Services > Credentials**.
5. Click **Create Credentials > OAuth client ID**.
   - Application type: **Web application**
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3001/api/auth/google/callback`
6. Copy the **Client ID** and **Client Secret** into your `.env` file.
7. Enable the following APIs under **APIs & Services > Library**:
   - Google Classroom API
   - Google Drive API
   - Gmail API
   - Google Calendar API

---

## API Documentation

See `API.md` for the complete API reference. Major endpoint groups:

- **Auth** -- Google OAuth login, token refresh, logout
- **Assignments** -- CRUD operations, filtering, Google sync
- **AI Generation** -- Content generation, version history, quality scoring
- **Submissions** -- Submit to Classroom/Drive/Gmail, track status
- **Analytics** -- Grade trends, performance predictions
- **Sync** -- Trigger and monitor Google Workspace sync
- **Study** -- Flashcard, quiz, and study guide generation
- **Schedule** -- AI scheduling suggestions, calendar integration
- **Collaboration** -- Study group management, resource sharing
- **Settings** -- User preferences and configuration

---

## Project Structure

```
HomeworkAI/
├── README.md
├── SETUP.md
├── API.md
├── SECURITY.md
├── docker-compose.yml
├── .gitignore
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   ├── .env.example
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── index.ts
│       ├── config/
│       │   ├── constants.ts
│       │   ├── database.ts
│       │   ├── google.ts
│       │   └── ai.ts
│       ├── types/
│       │   ├── index.ts
│       │   ├── assignment.types.ts
│       │   ├── ai.types.ts
│       │   └── google.types.ts
│       ├── middleware/
│       │   ├── auth.ts
│       │   ├── rateLimiter.ts
│       │   ├── errorHandler.ts
│       │   ├── validator.ts
│       │   └── security.ts
│       ├── services/
│       │   └── ai/
│       │       ├── claude.service.ts
│       │       ├── essay.generator.ts
│       │       ├── math.generator.ts
│       │       └── science.generator.ts
│       └── utils/
│           ├── logger.ts
│           ├── helpers.ts
│           ├── crypto.ts
│           └── validators.ts
└── frontend/
    ├── package.json
    ├── Dockerfile
    ├── nginx.conf
    ├── public/
    └── src/
        ├── index.tsx
        ├── App.tsx
        └── ...
```

---

## Running with Docker

```bash
# Start all services (databases + app)
docker compose up -d

# Start only databases (for local development)
docker compose up -d postgres redis mongo

# View logs
docker compose logs -f backend

# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v
```

---

## Deployment

### Frontend (Vercel)

1. Connect your GitHub repository to [Vercel](https://vercel.com).
2. Set the root directory to `frontend/`.
3. Build command: `npm run build`
4. Output directory: `build/`
5. Add environment variable `REACT_APP_API_URL` pointing to your backend URL.

### Backend (Railway)

1. Connect your GitHub repository to [Railway](https://railway.app).
2. Set the root directory to `backend/`.
3. Add PostgreSQL, Redis, and MongoDB services in Railway.
4. Configure all environment variables from `.env.example`.
5. Build command: `npm run build`
6. Start command: `npm start`
7. Railway will automatically provide `DATABASE_URL`, `REDIS_URL`, and `MONGODB_URI` for provisioned services.

---

## Security Notes

- All Google OAuth tokens are encrypted at rest using AES-256.
- JWTs use short-lived access tokens (15 min) with longer-lived refresh tokens (7 days).
- API endpoints are rate-limited to prevent abuse (100 req/min general, 10 req/min for AI).
- All user input is validated with Zod schemas before processing.
- Helmet middleware sets security headers (CSP, HSTS, X-Frame-Options, etc.).
- CORS is restricted to configured origins only.
- See `SECURITY.md` for the full security documentation.

## Academic Integrity Disclaimer

HomeworkAI is intended as an educational tool to help students learn and manage their workload. Users are responsible for complying with their institution's academic integrity policies. AI-generated content should be used as a learning aid and starting point, not submitted as-is without understanding and review. The Tutor mode is recommended for genuine learning. The developers are not responsible for misuse of this tool.

---

## License

This project is licensed under the [MIT License](LICENSE).

```
MIT License

Copyright (c) 2025 HomeworkAI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
=======
# Homework
AI
>>>>>>> 7ea25e0e8d2359cf19dc920de3294c2564c2fff7
