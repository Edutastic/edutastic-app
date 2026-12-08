# Edutastic AI Tutor — consolidated integration package

This archive combines the two supplied ZIPs without duplicating the Python tutor backend.

## What was merged

- `tutor-service/`: the Python FastAPI tutor backend, its app modules, requirements, README and tests.
- `app/api/tutor/route.ts`: Next.js API route. Requires a signed-in parent and verifies that the child profile belongs to that parent.
- `app/tutor-demo/page.tsx`: temporary authenticated test page.
- `components/Tutor/TutorBubble.tsx`: tutor message UI.
- `lib/tutor/client.ts` and `lib/tutor/types.ts`: frontend client and types.
- `ADD-TO-REPOSITORY.md`: original integration placement notes.

## Why one backend only?

The `edutastic-tutor.zip` and `tutor-addon.zip` contain the same Python backend files byte-for-byte. The add-on ZIP additionally contains the Next.js integration files. Therefore the standalone backend is included once, not copied twice.

## Target repository placement

Copy the contents of this archive into the root of `Edutastic/edutastic-app`, preserving paths:
- `tutor-service/`
- `app/api/tutor/route.ts`
- `app/tutor-demo/page.tsx` (temporary test page; remove before release)
- `components/Tutor/TutorBubble.tsx`
- `lib/tutor/client.ts`
- `lib/tutor/types.ts`

Do not overwrite existing files blindly. Compare any same-named files first and resolve conflicts.

## Configuration and local run

1. Add `TUTOR_URL="http://localhost:8000"` to your private local `.env` (not only `.env.example`). Keep `.env` out of Git.
2. In terminal 1, from the repository root:
   `cd tutor-service`
   `python -m venv .venv`
   Activate the virtual environment, then:
   `pip install -r requirements.txt`
   `python -m pytest -q`
   `uvicorn app.main:app --reload --port 8000`
3. In terminal 2, from the repository root:
   `npm run dev`
4. Sign in as a parent, create a child profile, then open:
   `http://localhost:3000/tutor-demo`

The demo calls `/api/child-profiles`, then `/api/tutor`. The Next.js route checks the Better Auth session, finds the parent account and confirms the selected child belongs to that parent before forwarding a request to the Python service.

## Important limitations / not yet verified

- This package has not been run against the live Edutastic repository.
- The Python README says the API tests and optional Ollama integration had not yet been run in the original authoring environment. Run the tests locally.
- TypeScript compilation, lint, and the demo page still need validation in the actual Edutastic checkout.
- `TutorBubble.tsx` imports `components/ui/Mascot` and `components/ui/Button`; verify those exact modules and their exported props exist in the target branch.
- The tutor API route assumes the current Edutastic Better Auth and Prisma models. It is designed to use the signed-in parent session, not a separate tutor login.
- The demo depends on the existing `/api/child-profiles` endpoint.

## Authentication troubleshooting

The public repository README describes local development with PostgreSQL in Docker, Prisma migrations, and Better Auth. Each developer has a separate local database and must register their own local parent account; a registration made on another developer's machine will not exist in yours.

Use the repository README's setup sequence:
- `npm ci`
- copy `.env.example` to `.env` only if you do not already have a working `.env`
- set a private `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL="http://localhost:3000"`
- `docker compose up -d`
- `npx prisma migrate status`
- `npx prisma migrate dev`
- `npx prisma generate`
- `npm run dev`

Then visit `http://localhost:3000/register` and `http://localhost:3000/login`.

If registration fails, capture the exact browser error and inspect the terminal output and browser DevTools Network tab for `/api/auth/sign-up/email` (or `/api/auth/` requests). Do not disable auth or manually insert password hashes. Do not share `.env`, passwords, session cookies, or secrets.

## Before committing

From repository root:
- `npm run lint`
- `npx tsc --noEmit`
- `python -m pytest -q` from `tutor-service`

Review `git status` and `git diff` before committing. Never commit `.env`, local database files, or real child data.
