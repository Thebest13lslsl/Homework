# HomeworkAI -- Setup Guide

This guide walks through every step needed to run HomeworkAI locally, from creating Google Cloud credentials to starting the development servers.

---

## 1. Google Cloud Console Setup

### 1.1 Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown at the top of the page and select **New Project**.
3. Enter project name: `HomeworkAI` (or your preferred name).
4. Click **Create** and wait for the project to be provisioned.
5. Select the new project from the project dropdown.

### 1.2 Enable Required APIs

Navigate to **APIs & Services > Library** and enable each of the following:

- **Google Classroom API** -- for syncing courses, coursework, and submissions.
- **Google Drive API** -- for reading assignment attachments and uploading submissions.
- **Gmail API** -- for parsing homework-related emails and sending submissions.
- **Google Calendar API** -- for creating study schedule events.

Click each API name, then click **Enable**.

### 1.3 Configure OAuth Consent Screen

1. Navigate to **APIs & Services > OAuth consent screen**.
2. Select **External** as the user type (or **Internal** if using Google Workspace for Education).
3. Fill in the required fields:
   - **App name**: `HomeworkAI`
   - **User support email**: your email address
   - **Developer contact email**: your email address
4. Click **Save and Continue**.
5. On the **Scopes** page, click **Add or Remove Scopes** and add:
   - `openid`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
   - `https://www.googleapis.com/auth/classroom.courses.readonly`
   - `https://www.googleapis.com/auth/classroom.coursework.me`
   - `https://www.googleapis.com/auth/classroom.coursework.students`
   - `https://www.googleapis.com/auth/drive`
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/calendar`
6. Click **Save and Continue**.
7. On the **Test users** page, add your Google account email. Click **Save and Continue**.
8. Review the summary and click **Back to Dashboard**.

### 1.4 Create OAuth Credentials

1. Navigate to **APIs & Services > Credentials**.
2. Click **Create Credentials > OAuth client ID**.
3. Select **Web application** as the application type.
4. Name: `HomeworkAI Web Client`
5. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
6. Under **Authorized redirect URIs**, add:
   - `http://localhost:3001/api/auth/google/callback`
7. Click **Create**.
8. A dialog will show your **Client ID** and **Client Secret**. Copy both values -- you will need them in Step 3.

---

## 2. Database Setup

### 2.1 PostgreSQL

**Option A: Install locally**

- macOS: `brew install postgresql@16 && brew services start postgresql@16`
- Ubuntu/Debian: `sudo apt install postgresql-16 && sudo systemctl start postgresql`
- Windows: Download from [postgresql.org](https://www.postgresql.org/download/windows/)

Create the database:

```sql
sudo -u postgres psql
CREATE USER homeworkai WITH PASSWORD 'your_password';
CREATE DATABASE homeworkai OWNER homeworkai;
GRANT ALL PRIVILEGES ON DATABASE homeworkai TO homeworkai;
\q
```

**Option B: Use Docker (recommended)**

```bash
docker compose up -d postgres
```

### 2.2 Redis

**Option A: Install locally**

- macOS: `brew install redis && brew services start redis`
- Ubuntu/Debian: `sudo apt install redis-server && sudo systemctl start redis`
- Windows: Use [Memurai](https://www.memurai.com/) or WSL

**Option B: Use Docker**

```bash
docker compose up -d redis
```

Verify Redis is running: `redis-cli ping` (should return `PONG`).

### 2.3 MongoDB

**Option A: Install locally**

- macOS: `brew tap mongodb/brew && brew install mongodb-community@7.0 && brew services start mongodb-community`
- Ubuntu/Debian: Follow the [MongoDB installation guide](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-ubuntu/)
- Windows: Download from [mongodb.com](https://www.mongodb.com/try/download/community)

**Option B: Use Docker**

```bash
docker compose up -d mongo
```

**Option C: Start all databases at once**

```bash
docker compose up -d postgres redis mongo
```

---

## 3. Environment Configuration

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in the following values:

```env
# PostgreSQL -- update with your credentials
DATABASE_URL=postgresql://homeworkai:your_password@localhost:5432/homeworkai?schema=public

# Redis
REDIS_URL=redis://localhost:6379

# MongoDB
MONGODB_URI=mongodb://localhost:27017/homeworkai_analytics

# JWT -- generate secure random strings for production
JWT_SECRET=generate-a-64-char-random-string-here
JWT_REFRESH_SECRET=generate-another-64-char-random-string-here

# Google OAuth -- from Step 1.4
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret

# Anthropic -- get your key from https://console.anthropic.com/
ANTHROPIC_API_KEY=sk-ant-your-key-here

# Encryption -- generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
ENCRYPTION_KEY=your-64-char-hex-string
ENCRYPTION_IV=your-32-char-hex-string
```

To generate secure secrets:

```bash
# JWT secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Encryption key (32 bytes = 64 hex chars)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Encryption IV (16 bytes = 32 hex chars)
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

---

## 4. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to inspect the database
npx prisma studio

# Start the development server
npm run dev
```

The backend will start on `http://localhost:3001`. You should see:

```
[info] Server is running on port 3001
[info] PostgreSQL connected
[info] Redis connected
[info] MongoDB connected
```

---

## 5. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will start on `http://localhost:3000` and open in your default browser.

If you need to point the frontend to a different backend URL, create a `.env` file in the `frontend/` directory:

```env
REACT_APP_API_URL=http://localhost:3001
```

---

## 6. Running in Development

Open two terminal windows:

**Terminal 1 -- Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 -- Frontend:**
```bash
cd frontend
npm start
```

The backend runs with `nodemon` and will auto-restart on file changes. The frontend runs with `react-scripts` and supports hot module replacement.

### Useful Development Commands

```bash
# Backend
npm run test              # Run tests with coverage
npm run test:watch        # Run tests in watch mode
npm run lint              # Lint TypeScript files
npx prisma studio         # Visual database browser
npx prisma migrate dev    # Create and apply a new migration

# Frontend
npm test                  # Run tests in watch mode
npm run build             # Create production build
```

---

## 7. Running with Docker

To run the entire stack (databases + backend + frontend) with Docker:

```bash
# Create a .env file in the project root with your secrets
cp backend/.env.example .env
# Edit .env with your Google and Anthropic credentials

# Build and start all services
docker compose up -d --build

# Check service status
docker compose ps

# View logs
docker compose logs -f

# Stop everything
docker compose down
```

Services will be available at:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`
- MongoDB: `localhost:27017`

Note: When running in Docker, the backend port is `5000` (not `3001`).

---

## 8. Troubleshooting

### "ECONNREFUSED" when connecting to PostgreSQL

- Verify PostgreSQL is running: `pg_isready` or `docker compose ps`
- Check the `DATABASE_URL` in your `.env` matches your PostgreSQL credentials.
- If using Docker, make sure the postgres container is healthy: `docker compose logs postgres`

### "ECONNREFUSED" when connecting to Redis

- Verify Redis is running: `redis-cli ping`
- If using a password, make sure `REDIS_PASSWORD` is set in `.env`.

### "ECONNREFUSED" when connecting to MongoDB

- Verify MongoDB is running: `mongosh --eval "db.runCommand({ping:1})"`
- If using Docker with authentication, verify `MONGO_USER` and `MONGO_PASSWORD` match.

### Prisma migration fails

- Make sure PostgreSQL is running and `DATABASE_URL` is correct.
- Try resetting the database: `npx prisma migrate reset` (WARNING: deletes all data).
- Check for pending migrations: `npx prisma migrate status`

### Google OAuth "redirect_uri_mismatch" error

- Verify the redirect URI in Google Cloud Console matches `GOOGLE_REDIRECT_URI` in `.env` exactly.
- For local development it should be: `http://localhost:3001/api/auth/google/callback`
- Changes to OAuth settings in Google Cloud Console can take a few minutes to propagate.

### Google OAuth "access_denied" error

- Make sure your Google account is added as a test user in the OAuth consent screen.
- While the app is in "Testing" mode, only test users can sign in.

### "MODULE_NOT_FOUND" errors

- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Make sure you have run `npx prisma generate` in the backend directory.

### CORS errors in the browser

- Check that `CORS_ORIGINS` in `.env` includes your frontend URL.
- For local development: `CORS_ORIGINS=http://localhost:3000,http://localhost:3001`

### AI generation returns errors

- Verify your `ANTHROPIC_API_KEY` is valid at [console.anthropic.com](https://console.anthropic.com/).
- Check you have sufficient credits on your Anthropic account.
- Review rate limit settings if you are getting 429 errors.

### Port conflicts

- If port 3000 or 3001 is already in use, either stop the conflicting process or change the port in `.env`.
- Frontend port can be changed with: `PORT=3002 npm start`
- Backend port is set via the `PORT` variable in `backend/.env`.
