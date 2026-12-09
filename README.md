# The Palate Journal — Production Readiness

This repository contains a Next.js application. Actions performed to prepare for production:

- Added `.env.example` with recommended variables
- Added ESLint / Prettier configs
- Added Sentry initialization (`src/sentry.server.ts`, `src/sentry.client.ts`)
- Added healthcheck endpoint at `/api/health`
- Added security headers in `next.config.js`
- Added `Dockerfile` and `.dockerignore`
- Added GitHub Actions CI workflow `.github/workflows/ci.yml`

Quick start (production build):

```bash
npm ci
npm run build
npm start
```

Docker build:

```bash
docker build -t palate-journal:latest .
docker run -e MONGODB_URI="$MONGODB_URI" -p 3000:3000 palate-journal:latest
```

Next steps:
- Add tests and CI test coverage
- Finish lint migration or pin ESLint to compatible version
- Configure Sentry DSN and secrets in environment
- Configure deployment (Vercel, Docker registry, or Kubernetes)
