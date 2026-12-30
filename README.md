# Wrong Number 0.2 — Cinematic Web Frontend

A mobile-first Next.js frontend prototype for the Wrong Number hybrid interactive-fiction platform.

## Included
- Cinematic discover/home screen
- Story catalogue with Romance, Mystery, Adventure and Friendship concepts
- Temi Alade conversation screen
- Suggested replies and local scripted dialogue
- Trust/Spark descriptive status and chapter progression
- Story notes panel
- Story library and player profile
- Local browser persistence
- Responsive desktop and mobile layouts

## Run locally
Requires Node.js 18.17+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current implementation boundary
This is a frontend prototype. The chat uses local scripted response logic and browser localStorage. It does not yet use a live LLM, Supabase, real authentication, server-authoritative scoring, age verification, moderation service or payment processing. Do not deploy it as a production AI companion service without those controls.

## Next engineering steps
1. Move story state and message persistence to Supabase.
2. Add authenticated server routes and row-level security.
3. Implement server-side safety screening.
4. Add structured Reader output validation.
5. Add deterministic story progression and idempotent state updates.
6. Add Actor generation with a provider adapter.
7. Add privacy controls, account deletion and reporting.
8. Add automated story, safety and character-consistency tests.

## Suggested environment variables for the backend phase
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
LLM_API_KEY=
LLM_BASE_URL=
```
Never expose service-role or LLM secrets in browser code.
