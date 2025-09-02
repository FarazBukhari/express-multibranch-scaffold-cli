# Express Multi-Branch Scaffold + One-Click Project Creator

Spin up a brand-new **Express + TypeScript** API with only the features you want.  
This repo includes:

- A clean **Express baseline** with a merge-friendly _module auto-loader_
- A full **slug manifest** (feature branches) matching your spec
- An interactive **CLI** that asks which slugs to include and builds a ready-to-run project
- An optional script to generate a **multi-branch** repo (one branch per slug)

> Node ≥ **20.11** recommended. Works with **pnpm** (preferred) or **npm**.

---

## Quick start (recommended)

Create a new project from this scaffold via the interactive CLI:

```bash
pnpm install
pnpm run create:project
# 1) Enter your project folder name
# 2) Use SPACE to select slugs (features)
# 3) Confirm optional GitHub push and enter the repo URL if you want to push
```

Then:`

```bash
cd <your-project-name>
cp .env.example .env
pnpm dev
# Health check -> http://localhost:3000/health
# OpenAPI docs (if selected) -> http://localhost:3000/docs
```

What the CLI does for you:
- Copies the Express baseline
- Adds the modules you select (rich implementations where available; stubs otherwise)
- Injects the correct **dependencies**, installs them, and creates a **README**
- Initializes **git**, makes your first commit, and optionally **pushes to GitHub**

---

## What’s included

### Baseline (always included)
- **Express + TypeScript** (`src/server.ts`)
- **pino-http** logging (level via `LOG_LEVEL`)
- **Module auto-loader** (`src/modules/_loader.ts`) that finds `src/modules/**/module.ts` and calls `register(app: Express)`
- Core health route: `GET /health`

### Rich Express modules (pre-wired)
These are implemented with real endpoints and env gates:

- `db/mongodb-mongoose` – Mongo connect + `/v1/db/status`
- `auth/local-jwt` – Register/Login, bcrypt, JWT access/refresh
- `api/rest-openapi` – `GET /openapi.json` + Swagger UI at `/docs`
- `api/rate-limit` – Global limiter on `/v1/*`
- `storage/s3-basic` – Base64 → S3 upload
- `storage/image-processing` – `POST /v1/images/resize` (Sharp)
- `storage/resumable-uploads` – tus server mounted at `/tus/*`
- `jobs/cron` – Example scheduled job
- `payments/stripe-checkout` – Create Checkout sessions
- `email/smtp-nodemailer` – SMTP send endpoint
- `i18n/i18next` – Middleware + `/v1/i18n/hello`
- `realtime/socketio` – `app.get('io')` broadcasting

_All other slugs are scaffolded as minimal “ping” modules (clean to merge and extend)._

---

## Full slug manifest

```
stack/express
auth/local-jwt
auth/local-session
auth/google-oauth
auth/github-oauth
auth/apple-oauth
auth/passwordless-magiclink
auth/rbac
db/postgres-prisma
db/mysql-prisma
db/mongodb-mongoose
db/audit-softdelete
api/rest-openapi
api/rate-limit
storage/s3-basic
storage/s3-presigned
storage/gcs
storage/azure-blob
storage/firebase-storage
storage/image-processing
storage/resumable-uploads
realtime/socketio
realtime/ws
jobs/cron
jobs/temporal
payments/stripe-checkout
payments/stripe-subscriptions
payments/paypal
email/smtp-nodemailer
email/sendgrid
email/ses
notify/twilio-sms
notify/push-fcm
obs/pino-pretty
obs/opentelemetry
obs/sentry
security/csrf-cors
security/dependency-audit
privacy/gdpr-tools
devops/github-actions
devops/docker-compose
devops/kubernetes
devops/terraform-aws
runtime/pm2
search/meilisearch
search/typesense
search/elasticsearch
admin/adminjs
i18n/i18next
analytics/posthog
firebase/auth
firebase/firestore
firebase/storage
firebase/messaging

recipes/auth-local-google
recipes/saas-starter
recipes/realtime-chat
recipes/file-service-s3
recipes/firebase-mini
recipes/event-driven
recipes/minimal-api
recipes/notify-suite
recipes/stripe-saas
recipes/observability-pro
recipes/files-and-search
recipes/realtime-dashboard
```

> The CLI ensures `stack/express` is included. You can add as many others as you like.

---

## Environment

Copy the example env and fill only what you need:

```bash
cp .env.example .env
```

Common vars:

- **MongoDB**: `MONGODB_URI`
- **JWT Auth**: `JWT_SECRET`, `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL`
- **Swagger**: `SWAGGER_TITLE`, `SWAGGER_VERSION`, `API_BASE_URL`
- **S3**: `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
- **SMTP**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- **Stripe**: `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `CHECKOUT_SUCCESS_URL`, `CHECKOUT_CANCEL_URL`

> Modules are _env-gated_: if the required env is missing, the module stays inactive.

---

## Generated project layout (after CLI)

```
<your-project-name>/
  .env.example
  package.json
  tsconfig.json
  src/
    server.ts
    modules/
      _loader.ts
      core/health/module.ts
      ... (your selected modules here)
```

---

## Commands

In the **scaffold repo** (this repo):

```bash
pnpm install
pnpm run create:project   # interactive project generator
```

Inside the **generated project**:

```bash
pnpm install
cp .env.example .env
pnpm dev
```

---

## Optional: build the full multi-branch repo

If you prefer a repo with one branch per slug (for cherry-picking/recipes):

```bash
# zsh/macOS friendly
zsh scripts/bootstrap-all.sh <YOUR_GIT_REMOTE_URL>
```

This will:
- init git on `main`
- create a branch per slug
- scaffold each branch’s module (rich or stub)
- commit and optionally push

---

## Tips & Notes

- **Real-time**: Socket.IO is pre-wired. Access via `app.get('io')`.
- **Webhooks** (e.g., Stripe) need raw bodies. Example:
  ```ts
  app.post('/v1/webhooks/stripe', express.raw({ type: 'application/json' }), handler);
  ```
- **Extending stubs**: Every stub lives at `src/modules/<slug>/module.ts` with a simple `register(app)`—add routes/services as needed.
- **TypeScript**: Already configured. Use `tsx` for dev.
- **Package manager**: Uses `pnpm` if present, otherwise `npm`.

---

## Troubleshooting

- **Port in use** → change `PORT` in `.env`.
- **Module didn’t load** → check required env vars, restart dev server.
- **macOS `readarray` error** → run shell scripts with `zsh`.

---

## License

MIT
