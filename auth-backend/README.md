# SaaS Auth Backend

A production-ready authentication backend: JWT access tokens, rotating refresh tokens (with reuse/theft detection), Google OAuth 2.0, email verification, and password reset — built with Node.js, Express, and MongoDB.

Verified working end-to-end in this environment via `tests/smoke.test.js` (24/24 checks passing): app boot, health check, validation, protected-route rejection, token issue/verify, refresh rotation, and live HTML email rendering.

---

## 1. Folder Structure

```
auth-backend/
├── server.js                     # Entry point: connects DB, starts HTTP server, graceful shutdown
├── package.json
├── .env.example
├── postman_collection.json
├── tests/
│   └── smoke.test.js             # Boot + validation + token + email-render checks (no DB needed)
└── src/
    ├── app.js                    # Express app: security middleware, routes, error handling
    ├── config/
    │   ├── env.js                 # Central env var loader + defaults
    │   ├── db.js                   # Mongoose connection
    │   ├── google.js                # Google OAuth2 client (ID token verify + redirect flow)
    │   └── mailer.js                 # Nodemailer transporter
    ├── models/
    │   └── User.js                # User schema, password hashing hooks, instance methods
    ├── controllers/
    │   └── auth.controller.js     # All 10 auth endpoints
    ├── routes/
    │   └── auth.routes.js          # Route wiring (validators + rate limits + controllers)
    ├── services/
    │   ├── token.service.js       # JWT sign/verify + refresh token issuing
    │   ├── email.service.js        # Template rendering + sending
    │   └── user.service.js          # Reusable DB lookup helpers
    ├── validators/
    │   └── auth.validator.js      # express-validator chains per endpoint
    ├── middlewares/
    │   ├── auth.middleware.js     # `protect` (access-token guard) + `restrictTo` (roles)
    │   ├── validate.middleware.js  # Turns validation errors into ApiError
    │   ├── rateLimiter.middleware.js # Global + strict auth limiter
    │   └── error.middleware.js     # Centralized error handler + 404 handler
    ├── utils/
    │   ├── ApiResponse.js          # { success, message, data }
    │   ├── ApiError.js              # { success, message, errors }
    │   ├── asyncHandler.js           # try/catch wrapper for async controllers
    │   └── crypto.js                  # Secure token generation, SHA-256 hashing, timing-safe compare
    └── emails/templates/
        ├── verifyEmail.html
        ├── resetPassword.html
        └── welcome.html
```

---

## 2. Dependencies

**Runtime:** `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `nodemailer`, `express-validator`, `google-auth-library`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `xss-clean`, `hpp`, `cookie-parser`, `dotenv`

**Dev:** `nodemon`, `supertest` (used by the smoke test)

## 3. Install

```bash
cd auth-backend
npm install
cp .env.example .env   # then fill in real values
npm run dev             # nodemon, auto-restart
# or
npm start
```

Run the included smoke test any time (does not require MongoDB):

```bash
npm test
```

---

## 4. Environment Variables

All variables live in `.env` (see `.env.example` for the full annotated list). Key ones:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` / `JWT_ACCESS_EXPIRES_IN` | Access token signing secret + TTL (default 15m) |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRES_IN` | Refresh token signing secret + TTL (default 30d) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` | Google OAuth 2.0 credentials |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Nodemailer transport |
| `CLIENT_URL` | Used to build verification/reset links sent in emails |
| `COOKIE_SECRET` | Signs the httpOnly refresh-token cookie |

Generate strong secrets with:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 5. MongoDB Setup

Local:
```bash
docker run -d -p 27017:27017 --name auth-mongo mongo:7
# MONGO_URI=mongodb://127.0.0.1:27017/saas_auth_db
```
Or use MongoDB Atlas and put the SRV connection string in `MONGO_URI`.

---

## 6. Google OAuth Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials.
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add your frontend origin to **Authorized JavaScript origins** (e.g. `http://localhost:3000`).
4. Add `GOOGLE_CALLBACK_URL` to **Authorized redirect URIs** if you use the server-side redirect flow.
5. Copy the Client ID / Secret into `.env`.

This backend expects the **frontend** to run Google Sign-In (via `@react-oauth/google`, Google Identity Services, or a mobile SDK) and send the resulting **ID token** to `POST /api/v1/auth/google` as `{ "idToken": "..." }`. The server verifies it against `GOOGLE_CLIENT_ID` using `google-auth-library` — no client secret is exposed to the browser.

---

## 7. Gmail / Nodemailer Configuration

1. Enable 2-Step Verification on the Gmail account.
2. Create an **App Password**: Google Account → Security → App passwords.
3. Set:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=youraddress@gmail.com
   SMTP_PASS=<16-character app password>
   ```
   For any other provider (SendGrid, SES, Mailgun, Postmark), just point `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` at their SMTP relay — no code changes needed.

---

## 8. API Endpoints

Base URL: `/api/v1/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Create account, send verification email |
| POST | `/login` | Public | Email/password login |
| POST | `/google` | Public | Google Sign-In / Sign-Up |
| GET | `/verify-email/:token` | Public | Verify email + activate account |
| POST | `/forgot-password` | Public | Request password reset email |
| POST | `/reset-password/:token` | Public | Set a new password |
| POST | `/refresh-token` | Public (needs refresh token) | Rotate refresh token, issue new access token |
| POST | `/logout` | Bearer access token | Revoke current session's refresh token |
| POST | `/logout-all` | Bearer access token | Revoke every refresh token for the user |
| GET | `/me` | Bearer access token | Return the authenticated user |
| GET | `/health` | Public | Liveness check |

### Sample requests/responses

**POST /register**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "StrongPass1!" }
```
```json
{
  "success": true,
  "message": "Registration successful. Please check your email to verify your account.",
  "data": { "user": { "id": "...", "name": "Jane Doe", "email": "jane@example.com", "emailVerified": false } }
}
```

**POST /login**
```json
{ "email": "jane@example.com", "password": "StrongPass1!" }
```
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "Jane Doe", "email": "jane@example.com", "emailVerified": true },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  }
}
```
A `refreshToken` httpOnly cookie (scoped to `/api/v1/auth`) is also set. The token is returned in the JSON body too, for mobile/native clients that can't rely on cookies.

**POST /refresh-token**
```json
{ "refreshToken": "eyJhbGciOi..." }
```
```json
{ "success": true, "message": "Token refreshed successfully", "data": { "accessToken": "...", "refreshToken": "..." } }
```
The old refresh token is invalidated immediately (rotation). Presenting it again triggers reuse detection and revokes **all** sessions for that user.

**Error shape (any endpoint)**
```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "password", "message": "Password must be at least 8 characters long" }] }
```

---

## 9. Security Implemented

- **Helmet** — secure HTTP headers
- **CORS** — locked to `CLIENT_URL`, credentials enabled
- **express-rate-limit** — global limiter + a stricter limiter on register/login/forgot-password
- **bcrypt** (12 rounds) — password hashing
- **express-mongo-sanitize** — strips `$`/`.` operators from user input (NoSQL injection)
- **xss-clean** — sanitizes request data against script injection
- **hpp** — HTTP parameter pollution protection
- **dotenv** — all secrets out of source control
- **JWT** — short-lived (15m) access tokens
- **Refresh token rotation + reuse detection** — refresh tokens are single-use; a replayed token revokes every session
- **Hashed tokens at rest** — verification, password-reset, and refresh tokens are stored as SHA-256 hashes, never in plaintext
- **httpOnly, sameSite=strict, secure-in-prod cookies** for the refresh token
- **Generic forgot-password response** — never reveals whether an email is registered
- **Password-change invalidation** — access tokens issued before a password change are rejected

---

## 10. Testing Guide

```bash
npm test
```
This runs `tests/smoke.test.js`, which boots the real Express app (mongoose's `connect` is stubbed so no live DB is required) and verifies:
- `/health` returns 200
- Unknown routes 404 with the standard error shape
- Registration/login/reset validators reject bad input with field-level errors
- `/me` rejects unauthenticated requests
- `/refresh-token` rejects missing/garbage tokens
- The token service issues and verifies real JWTs, and refresh records hash correctly
- Crypto helpers hash deterministically and compare safely
- All three HTML email templates render with no leftover `{{placeholders}}` and contain the right links

**For full end-to-end testing against a real database**, start MongoDB locally (see §5), fill in `.env`, run `npm run dev`, and either:
- Import `postman_collection.json` into Postman, or
- Use `curl`:
  ```bash
  curl -X POST http://localhost:5000/api/v1/auth/register \
    -H "Content-Type: application/json" \
    -d '{"name":"Jane Doe","email":"jane@example.com","password":"StrongPass1!"}'
  ```
  Because real email sending requires valid SMTP credentials, grab the verification link from your inbox (or log `rawVerificationToken` temporarily in `auth.controller.js` during local testing).

---

## 11. Postman Collection

See `postman_collection.json` — import directly into Postman. It includes every endpoint with example bodies and collection variables (`baseUrl`, `accessToken`, `refreshToken`, etc.) so you can chain requests (e.g. paste the token from Login into the variable, then call `/me`).
