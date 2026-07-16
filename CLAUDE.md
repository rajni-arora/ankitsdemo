@AGENTS.md

# Project Overview

LinkedinGhostwriter is an AI-powered LinkedIn post generator for professionals and marketers who want to publish on-brand LinkedIn content without spending time drafting it themselves. The full core loop is now built: sign up → set up a persona (role, industry, audience, tone) → generate 3 AI-written post variations (each with a virality score and rationale) in that persona's voice → save the ones you like → review them later on a dedicated Saved Posts screen.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.10, App Router, TypeScript 5, React 19.2.4 |
| AI | OpenAI `gpt-4o`, called server-side only via a raw `fetch` to the Chat Completions API (no `openai` SDK dependency installed) — `app/api/generate-posts/route.ts` |
| Auth + Database | Supabase (`@supabase/ssr` 0.12, `@supabase/supabase-js` 2.110) — email/password auth + PostgreSQL with RLS |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`), Geist Sans/Mono fonts |
| Icons | Lucide React (`lucide-react`) |
| Toasts | Sonner |
| Deployment | Vercel (implied by project conventions; no explicit Vercel config files present) |

## Implemented Features

### Login / Signup (`/login`)

Combined sign in / sign up page (`src/app/login/page.tsx`), toggled client-side (no separate routes for each mode).

- `src/components/auth/auth-form.tsx` — client component with the form, validation (required fields, email format, min-length password), and Supabase calls (`signInWithPassword`, `signUp`).
- `src/components/auth/illustration-panel.tsx` — static, purely decorative right-panel illustration (no functional requirements).
- `src/lib/supabase/client.ts` — browser Supabase client via `@supabase/ssr`'s `createBrowserClient`.
- On sign up, inserts `first_name`/`last_name` into a `profiles` table (`id` FK → `auth.users.id`) with RLS enabled (`auth.uid() = id` for select/insert/update).
- Errors surface via Sonner toasts (`<Toaster />` mounted in `src/app/layout.tsx`).
- No "Sign in with Google/Microsoft" — email/password only.
- On success, redirects to `/persona`.

### Post-login welcome + Persona setup (`/persona`)

Client component (`src/components/persona/persona-setup.tsx`) shown right after login.

- Fetches the user's name from `profiles` for a "Welcome, {Full Name}!" header (skeleton while loading).
- Four required dropdowns (Role, Industry, Target Audience, Preferred Tone) upserted into a `personas` table (`user_id` FK → `auth.users.id`, unique per user, RLS `auth.uid() = user_id`).
- Pre-fills and switches to "Update persona" for returning users; redirects unauthenticated visitors to `/login`.
- On save, redirects to `/dashboard` (currently a placeholder page — no real dashboard yet).
- Light theme (`bg-white`, `zinc-900`/`zinc-700`/`zinc-500` text, `purple-700` illustration panel) — intentionally different palette from the dark `/login` screen.
