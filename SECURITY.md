# HomeworkAI -- Security Documentation

This document describes the security architecture, practices, and safeguards implemented in HomeworkAI.

---

## 1. Authentication Flow

HomeworkAI uses Google OAuth 2.0 for authentication combined with short-lived JWTs for session management.

### OAuth Flow

1. The user clicks "Sign in with Google" on the frontend.
2. The frontend redirects to Google's OAuth consent screen with the required scopes.
3. After consent, Google redirects back with an authorization code.
4. The frontend sends the authorization code to `POST /api/auth/google`.
5. The backend exchanges the code for Google access and refresh tokens using the `google-auth-library`.
6. The backend creates or updates the user record in PostgreSQL.
7. Google tokens are encrypted with AES-256-CBC and stored in the database.
8. The backend generates a short-lived JWT access token (15 minutes) and a longer-lived refresh token (7 days).
9. Both tokens are returned to the frontend.

### Token Lifecycle

- **Access tokens** expire after 15 minutes. The frontend automatically refreshes them before expiry using the refresh token endpoint.
- **Refresh tokens** expire after 7 days. When a refresh token is used, it is rotated: the old token is invalidated and a new one is issued.
- **Google tokens** are refreshed transparently by the backend when they expire, using the stored encrypted refresh token.

### JWT Security

- Tokens are signed with HMAC-SHA256 using separate secrets for access and refresh tokens.
- The payload includes: user ID, email, issued-at time, and expiration time.
- Tokens do not contain sensitive data (no passwords, no Google tokens).

---

## 2. Data Encryption

### At Rest

- **Google OAuth tokens** (access token, refresh token) are encrypted using AES-256-CBC before storage in PostgreSQL. The encryption key and IV are stored as environment variables, never in the codebase.
- **Database credentials** are stored in environment variables, not in code or configuration files.
- **PostgreSQL** should be configured with disk-level encryption in production (e.g., AWS RDS encryption, Railway's built-in encryption).

### In Transit

- All production traffic is served over HTTPS/TLS 1.2+.
- The backend sets `Strict-Transport-Security` headers via Helmet to enforce HTTPS.
- WebSocket connections use WSS (WebSocket Secure) in production.
- API communication between frontend and backend is encrypted via TLS.

---

## 3. API Rate Limiting

Rate limiting is implemented using `express-rate-limit` with Redis as the store for distributed deployments.

### General Endpoints

- **Window**: 60 seconds
- **Max requests**: 100 per window per IP
- Applies to all API endpoints.

### AI Generation Endpoints

- **Window**: 60 seconds
- **Max requests**: 10 per window per user
- Applies to `/api/ai/generate` and `/api/ai/score`.
- Stricter limits prevent abuse of the Anthropic API and control costs.

### Authentication Endpoints

- **Window**: 15 minutes
- **Max requests**: 5 per window per IP
- Applies to `/api/auth/google` and `/api/auth/refresh`.
- Prevents brute-force attacks on token exchange.

### Rate Limit Headers

Every response includes `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` headers so clients can manage their request cadence.

---

## 4. Input Validation and Sanitization

### Request Validation

- All incoming request bodies, query parameters, and URL parameters are validated using **Zod** schemas in the validator middleware.
- Invalid requests are rejected with a 400 status and detailed error messages before reaching any business logic.
- Type coercion is explicit -- strings are not silently converted to numbers.

### Sanitization

- User-provided strings are trimmed of leading and trailing whitespace.
- HTML content is not accepted in text fields. Any embedded HTML is escaped before storage.
- SQL injection is prevented by Prisma's parameterized queries -- raw SQL is not used.
- MongoDB injection is prevented by Mongoose's schema validation and type casting.
- File names and paths are sanitized to prevent directory traversal.

---

## 5. CSRF and XSS Protection

### CSRF Protection

- The API uses JWT bearer tokens in the `Authorization` header, not cookies. This architecture is inherently resistant to CSRF because browsers do not automatically include the `Authorization` header in cross-origin requests.
- CORS is configured to allow only specific origins (defined in `CORS_ORIGINS`).

### XSS Protection

- Helmet sets the `X-XSS-Protection` header for legacy browser protection.
- Helmet sets the `Content-Type-Options` header to `nosniff`, preventing MIME type sniffing.
- The React frontend automatically escapes JSX output, preventing stored XSS from API responses.
- Content Security Policy headers are set via Helmet to restrict script sources.
- AI-generated content is rendered using `react-markdown` with sanitized HTML, not `dangerouslySetInnerHTML`.

---

## 6. Academic Integrity Safeguards

HomeworkAI includes several safeguards to encourage responsible use:

### AI Mode Transparency

- Every AI-generated submission is tagged with `aiGenerated: true` and the `aiMode` used (TUTOR, DRAFT, or FULL_SOLUTION).
- The `TUTOR` mode is the default and recommended mode. It provides guidance without generating complete answers.
- The `DRAFT` mode generates starting content clearly intended for student revision.

### Quality and Originality Scoring

- Before submission, AI-generated content can be scored for quality and originality via `/api/ai/score`.
- The originality score estimates how distinguishable the content is from typical AI output.
- Low originality scores trigger a warning encouraging the student to revise and personalize the content.

### Audit Trail

- All AI generation requests are logged in the audit system with the user, assignment, mode, and timestamp.
- All submissions are logged with whether they were AI-generated and which mode was used.
- Audit logs are stored in MongoDB and are immutable (append-only).

### Usage Limits

- AI generation is rate-limited to 10 requests per minute per user.
- This prevents bulk generation and encourages thoughtful use of the AI tools.

---

## 7. Audit Logging

HomeworkAI maintains a comprehensive audit log stored in MongoDB for performance and flexibility.

### Logged Events

- **Authentication**: login, logout, token refresh, token revocation
- **Assignments**: create, update, delete, status changes
- **AI Generation**: generation requests, mode selection, content scoring
- **Submissions**: submission creation, status changes, target platform uploads
- **Sync**: sync triggers, sync completions, sync failures
- **Settings**: setting changes
- **Groups**: group creation, member joins, resource sharing
- **Security**: rate limit hits, authentication failures, authorization denials

### Log Entry Structure

Each audit log entry contains:
- **userId**: the authenticated user who performed the action
- **action**: the type of action (e.g., `AI_GENERATE`, `ASSIGNMENT_CREATE`)
- **resource**: the resource type affected (e.g., `assignment`, `submission`)
- **resourceId**: the specific resource ID
- **details**: a JSON object with action-specific metadata
- **ipAddress**: the client's IP address
- **userAgent**: the client's user agent string
- **createdAt**: the timestamp of the action

### Retention

- Audit logs are retained for 1 year in production.
- Logs older than the retention period are automatically archived or deleted via a scheduled job.
- Audit log entries are append-only and cannot be modified or deleted through the API.

---

## 8. Privacy Policy Considerations

### Data Collected

- **Google profile data**: name, email, avatar URL (from OAuth)
- **Google Workspace data**: Classroom courses and assignments, Drive file metadata, Gmail message subjects and bodies, Calendar events
- **User-generated data**: manually created assignments, settings, study group memberships
- **AI interaction data**: prompts sent to Claude, generated content, quality scores
- **Technical data**: IP addresses, user agents, timestamps (in audit logs)

### Data Usage

- Google Workspace data is used solely to populate the assignment dashboard and enable submission features.
- AI interaction data is used to generate content and is not shared with third parties beyond the Anthropic API.
- Audit log data is used for security monitoring and troubleshooting.

### Third-Party Data Sharing

- **Anthropic**: Assignment content and user instructions are sent to the Anthropic Claude API for content generation. Anthropic's data handling is governed by their terms of service and privacy policy.
- **Google**: Submissions are uploaded to Google Classroom, Drive, or Gmail as directed by the user.
- No other third parties receive user data.

### User Rights

- Users can request an export of all their data.
- Users can request deletion of their account and all associated data.
- Users can revoke Google OAuth access at any time through their Google Account settings.

---

## 9. Data Retention and Deletion

### Retention Periods

| Data Type | Retention Period |
|---|---|
| User account data | Until account deletion |
| Assignment data | Until account deletion |
| Submission data | Until account deletion |
| AI-generated content | Until account deletion |
| Google OAuth tokens | Until account deletion or token revocation |
| Audit logs | 1 year |
| Redis cache entries | TTL-based (15 min to 24 hours) |
| Session data | 7 days (refresh token expiry) |

### Account Deletion

When a user requests account deletion:

1. The user's JWT refresh tokens are immediately revoked.
2. All Google OAuth tokens are decrypted and revoked with Google.
3. All user data is cascade-deleted from PostgreSQL (user, assignments, submissions, grades, feedback, schedules, study materials, settings, group memberships, audit logs).
4. Associated audit log entries in MongoDB are marked for deletion and removed in the next cleanup cycle.
5. Redis cache entries associated with the user are purged.
6. The deletion event itself is logged for compliance purposes (without PII).

### Data Cleanup Jobs

- **Expired sessions**: Redis automatically evicts expired keys via TTL.
- **Orphaned audit logs**: A weekly job removes audit log entries for deleted users.
- **Old audit logs**: A monthly job archives or deletes audit logs older than the retention period.
- **Temporary files**: Any temporary files created during submission uploads are deleted immediately after use.

---

## Security Contact

If you discover a security vulnerability, please report it responsibly by emailing the project maintainers. Do not open a public issue for security vulnerabilities.
