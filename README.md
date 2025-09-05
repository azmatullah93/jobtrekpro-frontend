# JobTrek Pro Frontend

JobTrek Pro Backend is an **Express.js** application that powers the JobTrek Pro platform.
It provides authentication, file uploads, email notifications, and integrations with Google OAuth, AWS S3, and Gmail.
The application is fully Dockerized and can be run using **Docker Compose**.

---

## Features

- **Express.js** for API endpoints
- **Prisma ORM** with PostgreSQL
- **JWT Authentication** with refresh tokens
- **Google OAuth (Passport.js)** for single sign-on
- **Gmail SMTP** for transactional email sending
- **AWS S3** for file storage
- **Docker & Docker Compose** support for easy deployment

---

## Requirements

Before you begin, ensure you have:

- [Bun.js](https://bun.sh/) version `1.2.19+`
- [PostgreSQL](https://www.postgresql.org/) version `15+`
- [Docker](https://www.docker.com/) version `24.0.2+`
- [Docker Compose](https://docs.docker.com/compose/) version `2.18+`
- Google OAuth Client ID
- Gmail SMTP credentials
- AWS S3 credentials

---

## Environment Variables

Copy the example environment file and update values accordingly:

```bash
cp .env.example .env
```

### Required Environment Variables

| Variable                 | Description                                                  |
| ------------------------ | ------------------------------------------------------------ |
| `DB_HOST`                | PostgreSQL host                                              |
| `DB_PORT`                | PostgreSQL port (default `5432`)                             |
| `DB_NAME`                | PostgreSQL database name                                     |
| `DB_USER`                | PostgreSQL user                                              |
| `DB_PASSWORD`            | PostgreSQL password                                          |
| `DATABASE_URL`           | Full database connection string                              |
| `PGSSLMODE`              | SSL mode for DB (e.g., `require`)                            |
| `DATABASE_URL_SSL`       | Alternative DB connection string with SSL                    |
| `JWT_SECRET`             | JWT signing secret                                           |
| `JWT_REFRESH_SECRET`     | Refresh token secret                                         |
| `JWT_EXPIRES_IN`         | Expiry for JWT (e.g., `24h`)                                 |
| `JWT_REFRESH_EXPIRES_IN` | Expiry for refresh token (e.g., `30d`)                       |
| `GOOGLE_CLIENT_ID`       | Google OAuth client ID                                       |
| `GMAIL_USER`             | Gmail email address                                          |
| `GMAIL_APP_PASSWORD`     | Gmail app password (generated from Google security settings) |
| `FRONTEND_URL`           | URL of the frontend app                                      |
| `NODE_ENV`               | Environment (`development`, `production`)                    |
| `PORT`                   | API port (default `3000`)                                    |
| `AWS_ACCESS_KEY_ID`      | AWS access key                                               |
| `AWS_SECRET_ACCESS_KEY`  | AWS secret access key                                        |
| `AWS_REGION`             | AWS region (e.g., `us-west-2`)                               |
| `AWS_S3_BUCKET`          | S3 bucket name                                               |

---

## Installation (Local Development)

Install dependencies:

```bash
bun install
```

Run database migrations:

```bash
bunx prisma migrate dev
```

Start the development server:

```bash
bun run dev
```

The server will be available at [http://localhost:3000](http://localhost:3000).

---

## Running with Docker Compose

Build and start the containers:

```bash
docker compose up --build
```

This will start:

- The backend service
- A PostgreSQL database (if configured in `docker-compose.yml`)

To run in detached mode:

```bash
docker compose up -d
```

To stop the containers:

```bash
docker compose down
```

---

## Prisma Studio (Database Explorer)

To open Prisma Studio and view your database:

```bash
bunx prisma studio
```

---

## Deployment Notes

- Ensure all environment variables are set in your server environment before deploying.
- Use `NODE_ENV=production` for production builds.
- Consider using secrets management (e.g., Docker secrets, AWS Secrets Manager) for sensitive values.
