# LEAVE.IT

**Generate. Send. Report back.** LEAVE.IT turns the genuine reason you provide into a professionally worded leave request, then lets you track the real outcome. It never invents circumstances or promises approval.

## What’s included

- Responsive React and TypeScript app with a playful dark visual identity.
- Email, chat, and WhatsApp message formats with six tones and a five-level corporate intensity dial.
- Template generation that works without an AI provider. Optional AI use requires an explicit per-request opt-in in the generator.
- Express REST API with JWT sessions in HTTP-only cookies, Zod validation, ownership checks, rate limiting, and Prisma/MySQL persistence.
- Request history, editable outcome feedback, approval analytics, monthly Wrapped, fictional HR reactions, bingo, vocabulary comparison, and personal Hall of Fame.
- Local browser mode when the API is unavailable. Local mode is account-free and stores request history in this browser’s local storage. Avoid using it on a shared device.

Approval rate is **(Approved + Approved with modifications) / (Approved + Approved with modifications + Rejected)**. Pending, withdrawn, draft, and sent requests are excluded. This is a report of the user’s own history, not an acceptance prediction.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- MySQL 8 or a compatible MySQL service for synced accounts

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `server/.env.example` to `server/.env` and set a MySQL `DATABASE_URL` plus a long random `JWT_SECRET`. The root `.env.example` documents the same backend settings. Copy `client/.env.example` to `client/.env` only when you want to point the browser at a non-default API URL; the normal Vite proxy already targets `http://localhost:4000`.

3. Generate Prisma Client and apply the development migration:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. Start the API and frontend together:

   ```bash
   npm run dev
   ```

The frontend is at `http://localhost:5173`; the API is at `http://localhost:4000/api`. If MySQL is not configured, the browser app still works in local mode with template generation. Synced registration, login, and analytics require a running API and MySQL database.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite and Express |
| `npm run build` | Type-check and build the server and client |
| `npm test` | Run client and server unit/API tests |
| `npm run lint` | Run TypeScript checks |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Apply development migrations |
| `npm run db:deploy` | Apply checked-in migrations in production |

## Privacy and configuration

- The API hashes passwords with bcrypt and sends session JWTs only in HTTP-only cookies.
- Leave requests and feedback are scoped to the authenticated user. Deleting an account cascades through its records.
- AI is disabled unless a server `AI_API_KEY` is configured and the user opts in for that request. The backend sends only the leave details needed for that generation to the configured provider. Without a key, generation stays template-based.
- Password reset is a development placeholder: no email is sent until a delivery provider is configured.
- Local browser mode stores data in local storage on that device. Use a private device for sensitive reasons and delete records when they are no longer needed.
- Do not commit `.env` files or place production secrets in Vite variables. `VITE_API_URL` is a public service URL, not a secret.

## Deployment

`vercel.json` prepares the React app for Vercel and `render.yaml` describes the Express web service. Configure an external MySQL database, then set the Render `DATABASE_URL`, a generated `JWT_SECRET`, `CLIENT_ORIGIN` (the deployed Vercel origin), and optional AI variables. Set `COOKIE_SAME_SITE=none` for cross-site Vercel/Render cookies; production cookies are secure. Set Vercel `VITE_API_URL` to the Render service origin, run `npm run db:deploy` once the database is configured, then verify `/api/health` and the account, save, feedback, and analytics flows.

## Tests

Tests cover template fallback, reason preservation, input validation, approval calculation edge cases, authentication requirements, and user-scoped history queries. The API ownership test mocks Prisma; a live MySQL integration run requires a configured database.
