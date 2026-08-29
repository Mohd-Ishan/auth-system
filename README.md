# NovaID — Full-Stack Authentication System

A full-stack authentication system built with **React, Node.js, Express, and MongoDB**, with a modern authentication interface and a security-focused backend.

NovaID provides account registration, login, email verification, password reset, Google authentication, JWT-based sessions, refresh-token rotation, protected routes, and security middleware.

---

## Features

### Authentication

* User registration
* Email/password login
* Google OAuth 2.0 authentication
* Email verification
* Forgot password
* Password reset
* Logout from current session
* Logout from all sessions
* Protected routes
* Current-user endpoint

### Token & Session Security

* Short-lived JWT access tokens
* Refresh tokens
* Refresh-token rotation
* Refresh-token reuse detection
* Hashed refresh tokens stored in the database
* HttpOnly refresh-token cookies
* Password-change token invalidation
* Access tokens kept in frontend memory instead of localStorage

### Backend Security

* Helmet security headers
* CORS configuration
* Express rate limiting
* Strict authentication rate limiting
* MongoDB/NoSQL injection protection
* XSS protection
* HTTP Parameter Pollution protection
* Request validation
* Centralized error handling
* Secure password hashing with bcrypt
* Generic forgot-password responses to avoid account enumeration

### Frontend

* React + Vite
* Tailwind CSS
* Framer Motion animations
* Responsive authentication interface
* Login
* Registration
* Forgot password
* Password reset
* Email verification
* Protected dashboard
* Guest-only authentication pages
* Password strength indicator
* Client-side validation with Zod
* Server-side validation error handling
* Automatic access-token refresh
* Authentication state management

### Developer Tools

* Postman API collection
* Backend smoke tests
* Nodemon development server
* Environment-variable configuration
* Production build support

---

## Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* Framer Motion
* Axios
* React Hook Form
* Zod

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcryptjs
* Nodemailer
* Google Auth Library

### Security

* Helmet
* CORS
* express-rate-limit
* express-validator
* express-mongo-sanitize
* xss-clean
* hpp
* cookie-parser

### Testing

* Supertest
* Custom smoke-test suite

---

## Project Structure

```text
Loginsystem/
│
├── auth-frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
│
├── auth-backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── emails/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   ├── server.js
│   ├── package.json
│   └── postman_collection.json
│
├── .gitignore
├── README.md
└── LICENSE
```

---

## Authentication Flow

```text
                ┌─────────────────┐
                │     React       │
                │    Frontend     │
                └────────┬────────┘
                         │
                         │ HTTP / API
                         ▼
                ┌─────────────────┐
                │    Express      │
                │     API         │
                └────────┬────────┘
                         │
             ┌───────────┼───────────┐
             ▼           ▼           ▼
        ┌─────────┐ ┌─────────┐ ┌──────────┐
        │ MongoDB │ │  JWT    │ │ Nodemailer│
        │         │ │ Tokens  │ │  Email    │
        └─────────┘ └─────────┘ └──────────┘
```

---

## API Endpoints

Base API path:

```text
/api/v1/auth
```

| Method | Endpoint                 | Authentication | Description               |
| ------ | ------------------------ | -------------- | ------------------------- |
| POST   | `/register`              | Public         | Create a new account      |
| POST   | `/login`                 | Public         | Login with email/password |
| POST   | `/google`                | Public         | Google authentication     |
| GET    | `/verify-email/:token`   | Public         | Verify email              |
| POST   | `/forgot-password`       | Public         | Request password reset    |
| POST   | `/reset-password/:token` | Public         | Reset password            |
| POST   | `/refresh-token`         | Refresh token  | Rotate refresh token      |
| POST   | `/logout`                | Access token   | Logout current session    |
| POST   | `/logout-all`            | Access token   | Logout all sessions       |
| GET    | `/me`                    | Access token   | Get authenticated user    |
| GET    | `/health`                | Public         | API health check          |

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/auth-system.git

cd auth-system
```

### 2. Install backend dependencies

```bash
cd auth-backend
npm install
```

### 3. Configure backend environment variables

Create:

```text
auth-backend/.env
```

Use `auth-backend/.env.example` as the template.

Never commit `.env` to GitHub.

### 4. Start the backend

```bash
npm run dev
```

The backend will run on the configured port.

---

## Frontend Setup

Open another terminal:

```bash
cd auth-frontend
npm install
```

Create:

```text
auth-frontend/.env
```

Configure the API URL using the `.env.example` file.

Then run:

```bash
npm run dev
```

The frontend will be available through the Vite development server.

---

## Environment Variables

The project uses environment variables for sensitive configuration.

Important variables include:

```text
MONGO_URI
JWT_ACCESS_SECRET
JWT_REFRESH_SECRET
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
SMTP_USER
SMTP_PASS
COOKIE_SECRET
CLIENT_URL
VITE_API_BASE_URL
```

### Security Notice

Never commit:

```text
.env
```

or any file containing real credentials.

Use:

```text
.env.example
```

to document required environment variables without exposing secrets.

---

## Testing

The backend includes a smoke-test suite.

Run:

```bash
cd auth-backend
npm test
```

The tests cover areas such as:

* Health endpoint
* Unknown routes
* Request validation
* Protected routes
* JWT token handling
* Refresh-token behavior
* Cryptographic helpers
* Email template rendering

---

## Postman

The backend includes:

```text
auth-backend/postman_collection.json
```

Import this file into Postman to test the API endpoints.

The collection contains authentication endpoints and variables for tokens and the API base URL.

---

## Security Architecture

The application follows several security practices:

```text
Password
   │
   ▼
bcrypt hashing
   │
   ▼
MongoDB

Login
   │
   ├── Access Token ──► Short lifetime
   │
   └── Refresh Token ─► Rotation
                         │
                         ▼
                    Hash stored
                    in database
```

Refresh-token reuse detection is implemented so that replaying an invalidated refresh token can revoke the user's sessions.

---

## Development

Backend:

```bash
cd auth-backend
npm run dev
```

Frontend:

```bash
cd auth-frontend
npm run dev
```

Backend production start:

```bash
npm start
```

Backend tests:

```bash
npm test
```

---

## Future Improvements

Potential future improvements include:

* Role-based authorization UI
* Admin dashboard
* Multi-factor authentication
* OAuth providers beyond Google
* Session/device management
* Account deletion
* Login activity history
* Automated deployment
* Integration and end-to-end testing
* Docker configuration
* CI/CD with GitHub Actions

---

## License

This project is licensed under the MIT License.

See the `LICENSE` file for details.

---

## Author

**Mohd Ishan**

GitHub: `https://github.com/Mohd-Ishan`

Built as a full-stack authentication project demonstrating modern React, Node.js, Express, MongoDB, JWT authentication, OAuth, security practices, and API development.
