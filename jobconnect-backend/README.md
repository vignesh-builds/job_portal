# JobConnect Backend (Complete Core REST APIs)

## Implemented Modules
1. **Authentication & RBAC (`/api/auth/**`)**: Registration (`JOB_SEEKER`, `RECRUITER`), JWT Login, Forgot/Reset Password, Current User profile, and seeded `ADMIN`.
2. **Public Discovery (`/api/jobs/**`, `/api/public/**`)**: Dynamic multi-criteria job search (`JpaSpecificationExecutor`), pagination, sorting, featured/latest jobs, active companies, and platform statistics.
3. **Job Seeker Portal (`/api/job-seeker/**`, `/api/applications/**`, `/api/saved-jobs/**`)**: Profile management with auto-calculated completion percentage, PDF resume upload/download/delete (magic-byte verified), duplicate-safe job applications, application withdrawal, and saved jobs.
4. **Recruiter Portal (`/api/recruiter/**`)**: Company profile & logo upload, job CRUD with ownership verification, applicant filtering, resume download, application status pipeline, and interview scheduling.
5. **Admin Portal (`/api/admin/**`)**: Platform analytics, user activation/deactivation, job moderation (approve/reject/delete).
6. **Notifications (`/api/notifications/**`)**: In-app notification feed and unread count tracking.

## Build & Run
```bash
mvn clean compile
mvn spring-boot:run
```
Swagger UI: `http://localhost:8080/swagger-ui.html`
