# JobConnect — Full-Stack Job Portal

A full-stack job portal built with **Java 21, Spring Boot, Spring Security, JWT, PostgreSQL, React, and Vite**.

## Project structure

```text
jobconnect-fullstack/
├── jobconnect-backend/       # Spring Boot REST API
│   ├── src/
│   └── pom.xml
├── jobconnect-frontend/      # React + Vite frontend
│   ├── src/
│   └── package.json
├── .env.example              # Environment variable template (no real secrets)
├── .gitignore
└── README.md
```

## Main features

- User authentication with JWT and role-based access (Job Seeker, Recruiter, Admin)
- Public job search, filtering, sorting, and pagination
- Job seeker profile, resume upload, applications, and saved jobs
- Recruiter company profile, job management, applicants, and interview scheduling
- Admin dashboard, user management, and job moderation
- In-app notifications
- Swagger / OpenAPI API documentation

## Requirements

- Java 21
- Maven 3.8+
- Node.js 18+
- PostgreSQL

## Run locally

### 1. Configure the backend

Create a PostgreSQL database named `jobconnect_db` (or use your own database), then set the backend environment variables listed in `.env.example`.

**Do not commit real passwords, database credentials, API keys, or JWT secrets.** The `.env.example` file is only a template; Spring Boot does not automatically load it. Set the variables in your terminal or IDE Run Configuration.

At minimum, configure:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET` (strong Base64 secret, at least 32 random bytes before encoding)
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Run the backend:

```bash
cd jobconnect-backend
mvn spring-boot:run
```

Backend default port: `8080`

Swagger UI: `http://localhost:8080/swagger-ui.html`

### 2. Run the frontend

Open a second terminal:

```bash
cd jobconnect-frontend
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`

For a separately hosted backend, configure `VITE_API_BASE_URL` and `VITE_BACKEND_URL` in the frontend build environment. Configure backend `CORS_ALLOWED_ORIGINS` to include the deployed frontend origin.

## Deployment notes

- Deploy the backend and frontend as separate services unless your hosting setup intentionally serves the built frontend from the backend.
- Provision a PostgreSQL database and configure all secrets as hosting-provider environment variables.
- Use a persistent disk/object storage for uploaded resumes and company logos; ephemeral hosting filesystems may be cleared on restart or redeploy.
- Set `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` to the actual deployed frontend URL.
- Use a strong unique `JWT_SECRET` and `ADMIN_PASSWORD` in production.
- Do not use `ddl-auto=update` as a substitute for production database migrations.

## Notes

This repository contains application source code and configuration templates. Build outputs, dependency folders, local environment files, IDE metadata, logs, and runtime uploads are excluded through `.gitignore`.
