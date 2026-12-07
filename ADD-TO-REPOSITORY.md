# Tutor add-on: what goes where

Copy these into the root of the edutastic-app repository, keeping the folder names:

| File or folder | What it is |
|---|---|
| `tutor-service/` | The Python tutor (own folder, own README, own tests) |
| `app/api/tutor/route.ts` | Next.js route the pages call. Checks the login, looks up the child's nickname and age group, calls the tutor |
| `lib/tutor/types.ts`, `lib/tutor/client.ts` | Types and a small `askTutor()` function for pages |
| `components/Tutor/TutorBubble.tsx` | Shows the tutor's message, the hint button and "read to me" |
| `app/tutor-demo/page.tsx` | A test page at /tutor-demo. Remove before release |

Add one line to `.env.example` (and your own `.env` if the tutor runs somewhere else):

    TUTOR_URL="http://localhost:8000"

Run the tutor next to the app (in a second terminal):

    cd tutor-service
    pip install -r requirements.txt
    uvicorn app.main:app --port 8000

Then start the app as usual (`docker compose up -d`, `npm run dev`), log in, add a child profile
and open http://localhost:3000/tutor-demo.

Not tested yet against the real app: none of the TypeScript files has been compiled or run.
Run `npm run lint` and `npx tsc --noEmit` first, and read the Next.js docs in `node_modules/next/dist/docs/`
as `AGENTS.md` asks.
