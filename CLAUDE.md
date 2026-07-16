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
- On save, redirects to `/dashboard`.
- Light theme (`bg-white`, `zinc-900`/`zinc-700`/`zinc-500` text, `purple-700` illustration panel) — intentionally different palette from the dark `/login` screen.
- Also reachable post-login via the sidebar's "My Persona" link (see below) — same component handles both first-time setup and later edits.

### App shell — sidebar navigation

- `src/app/(app)/layout.tsx` — shared layout rendering `src/components/layout/sidebar.tsx` + a main content area; wraps `/dashboard`, `/persona`, and `/saved-posts` via a Next.js route group (URLs unchanged, no `/app` prefix).
- Sidebar: "Write a Post" (`/dashboard`), "My Persona" (`/persona`), "Saved Posts" (`/saved-posts`, placeholder route) — active route highlighted with a blue background. Below that, a disabled "Upcoming feature" section (Influencer Tracking, Publish to LinkedIn). Bottom: account row with initials + full name pulled from `profiles`.
- Sidebar itself does the auth guard (redirects to `/login` if no session) since it's the one component common to every screen in the shell.

### Write a Post (`/dashboard`)

- `src/components/dashboard/dashboard-header.tsx` — persona summary bar ("Writing as a {role} in {industry} · Audience: {target_audience}" from the `personas` table, or a CTA linking to `/persona` if none saved yet) + "⚡ Welcome back, {Full Name} 👋" heading (same `profiles` source as the sidebar).
- `src/components/dashboard/post-generation-form.tsx` — topic textarea (300-char counter, placeholder toolbar icons, placeholder grammar/clarity badges), single-select "Post Tone" pills (Authoritative / Conversational / Inspirational / Data-Driven / Storytelling), "✨ Generate Posts" button (loading + disabled state while generating).
- `src/app/api/generate-posts/route.ts` — the AI call described in the Tech Stack table above. Auth-checks the request via `src/lib/supabase/server.ts` (server-side Supabase client, `@supabase/ssr` + `next/headers` cookies), fetches the caller's `personas` row server-side (RLS-scoped), injects role/industry/target_audience/preferred_tone plus the topic and selected tone into the prompt, and calls `gpt-4o` in JSON mode. Returns `{ posts: [{ content, viralityScore, rationale }] }` (exactly 3 items).
- On a successful generation, the 3 variations render as cards below the form: virality score badge (green/`emerald`), post content, rationale, and a Save button. Save inserts into a `posts` table (`user_id`, `content`, `virality_score`, `tone`, `topic_prompt`) via the browser Supabase client, RLS-scoped to `auth.uid() = user_id`; the button swaps to a disabled "Saved" state (`Bookmark` → `BookmarkCheck`) once the insert succeeds.
- The card design itself isn't from a dedicated mock — the prompt that should have specified it (`prompts/feat6_productpage.md`) was empty, so the layout follows the styling-reference tokens from `prompts/feat7_productpage.md` (existing color/border/button conventions) instead.

### Saved Posts (`/saved-posts`)

- `src/components/saved-posts/saved-posts-list.tsx` — renders inside the same `(app)` sidebar shell. Header: `Bookmark` icon + "Saved Posts" heading + a live count pill. Fetches all rows from `posts` where `user_id = auth.uid()`, ordered by `created_at` descending.
- Each card: a derived title (first line/sentence of `content` — no dedicated title column), the green virality score badge (same token as the generation screen), a muted tone pill, the formatted saved date, a 3-line clamped preview, and a "Click to read full post →" toggle that expands the card in place to show the full text.
- Footer actions: Copy (clipboard + toast) and Delete. Delete removes the card immediately (optimistic) and shows an "Undo" toast; the actual Supabase `delete()` call is deferred ~4s so clicking Undo doesn't need a network round-trip.
- Empty state (`bookmark` icon, "No saved posts yet", link back to Write a Post) when the user has zero saved rows.
- No new tables/policies — reuses the `posts` table and RLS from the section above.
