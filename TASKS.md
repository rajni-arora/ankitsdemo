# Tasks

Tracks feature status against the product loop described in `CLAUDE.md`: sign up → set up persona → generate 3 AI post variations → save → review on Saved Posts.

## Done

- [x] **Login / Signup** (`/login`) — combined sign in/up page, toggled client-side
  - [x] `src/components/auth/auth-form.tsx` — form, validation, Supabase `signInWithPassword` / `signUp`
  - [x] `src/components/auth/illustration-panel.tsx` — static decorative right panel
  - [x] `src/lib/supabase/client.ts` — browser Supabase client (`@supabase/ssr`)
  - [x] `profiles` table (id FK → `auth.users.id`, `first_name`, `last_name`) with RLS (`auth.uid() = id`)
  - [x] Sonner `<Toaster />` mounted in root layout for error/success toasts
  - [x] `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` wired in `.env.local`
  - Source: `prompts/feat1_loginsignup.md`

- [x] **Post-login welcome + Persona setup** (`/persona`) — welcome header + 4-field persona form
  - [x] `src/components/persona/persona-setup.tsx` — fetches `profiles` name + existing `personas` row, dropdowns (Role/Industry/Audience/Tone), upsert on save, loading skeleton, pre-fill + "Update persona" for returning users
  - [x] `src/components/persona/persona-illustration-panel.tsx` — static decorative right panel (`bg-purple-700`)
  - [x] `personas` table (`user_id` FK → `auth.users.id`, unique per user) with RLS (`auth.uid() = user_id`), upserted via `onConflict: 'user_id'`
  - [x] Redirects: unauthenticated → `/login`; on save → `/dashboard`
  - [x] Login/signup (`auth-form.tsx`) now redirects to `/persona` instead of `/`
  - [x] `src/app/dashboard/page.tsx` — minimal placeholder ("Dashboard coming soon") so the post-save redirect resolves
  - Source: `prompts/feat2_userpersona.md`
  - Note: this screen's spec calls for a light theme (`bg-white`, `zinc-900` text) "consistent with the login/signup screens", but login/signup was built dark-themed per an explicit design override in that session — the two screens now have intentionally different palettes.

- [x] **App shell — sidebar navigation** — persistent left sidebar shared across the authenticated app
  - [x] `src/components/layout/sidebar.tsx` — Write a Post / My Persona / Saved Posts nav (active state, blue bg), disabled "Upcoming feature" section (Influencer Tracking, Publish to LinkedIn), bottom account row (initials + full name from `profiles`)
  - [x] `src/app/(app)/layout.tsx` — shared layout rendering the sidebar + main content; wraps `/dashboard`, `/persona`, `/saved-posts` via a route group (moved from their old top-level paths, URLs unchanged)
  - [x] `src/app/(app)/saved-posts/page.tsx` — placeholder route so the nav link resolves (list view out of scope — future Screen 4)
  - Source: `prompts/feat3_productpage.md`

- [x] **Dashboard header — persona summary + welcome** (`/dashboard`)
  - [x] `src/components/dashboard/dashboard-header.tsx` — persona summary bar ("Writing as a {role} in {industry} · Audience: {target_audience}" from `personas`, or a CTA linking to `/persona` when none saved) + "⚡ Welcome back, {Full Name} 👋" heading from `profiles`
  - [x] My Persona screen already met this prompt's requirements as originally built (pre-fills all four dropdowns from the saved row, upserts on `user_id`, "Update persona" button) — no changes needed
  - Source: `prompts/feat4_productpage.md`

- [x] **Post generation form + AI generation** (`/dashboard`)
  - [x] `src/components/dashboard/post-generation-form.tsx` — topic textarea (300 char counter, placeholder toolbar icons, placeholder grammar/clarity badges), single-select "Post Tone" pills (Authoritative / Conversational / Inspirational / Data-Driven / Storytelling), "✨ Generate Posts" button with loading/disabled state
  - [x] `src/app/api/generate-posts/route.ts` — auth-checked route handler; fetches the caller's `personas` row server-side, injects role/industry/target_audience/preferred_tone + topic + selected tone into the prompt, calls OpenAI `gpt-4o` (JSON mode) via raw `fetch`, returns 3 `{ content, viralityScore, rationale }` variations
  - [x] `src/lib/supabase/server.ts` — new server-side Supabase client (`@supabase/ssr` `createServerClient` + `next/headers` cookies) used by the route handler for auth + RLS-scoped persona lookup
  - Source: `prompts/feat5_productpage.md`
  - Note: the prompt scopes this to the input form + generation call only (no results display spec'd yet); on success the form currently just toasts confirmation. Rendering the 3 returned variations as cards is left for a future prompt — the API contract (`{ posts: [{ content, viralityScore, rationale }] }`) is already in place for it.

- [x] **Post results cards + Save to Postgres** (`/dashboard`)
  - [x] `posts` table (`user_id` FK → `auth.users.id` on delete cascade, `content`, `virality_score`, `tone`, `topic_prompt`, `created_at`) with RLS: select/insert/delete scoped to `auth.uid() = user_id` (no update policy — not needed yet)
  - [x] `src/components/dashboard/post-generation-form.tsx` — extended with a results grid (3 cards) below the generate button: virality score badge, post content, rationale, and a Save button (`Bookmark` → `BookmarkCheck` once saved) that inserts into `posts` via the browser Supabase client
  - Source: `prompts/feat7_productpage.md`
  - Note: `prompts/feat6_productpage.md` (which should spec these result cards) was empty when this was built — the card layout/copy is our own design, built from feat7's styling reference (color tokens, reuse existing button radius/weight, Lucide icons) rather than a dedicated mock. Revisit if feat6 is filled in later.
  - Follow-up (feat8): the virality badge was changed from purple to green (`emerald`) so it matches feat8's assumption that the Generated Posts screen already uses a green score badge.

- [x] **Saved Posts screen** (`/saved-posts`) — Screen 4
  - [x] `src/components/saved-posts/saved-posts-list.tsx` — reuses the shared sidebar shell; header (Bookmark icon + heading + live post-count pill); fetches all rows from `posts` for the current user, ordered by `created_at` descending
  - [x] Card per post: derived title (first line/sentence of `content`, no new column), virality score badge, tone pill, formatted saved date, 3-line clamped preview, "Click to read full post →" toggle that expands the card in place (chose expand-in-place over a modal — both were allowed by the spec)
  - [x] Copy button (clipboard + Sonner confirmation) and Delete button — delete removes the card optimistically and shows an "Undo" toast; the actual `delete().eq('id', postId)` is deferred ~4s so Undo doesn't need a second round-trip
  - [x] Empty state: muted bookmark icon, "No saved posts yet" heading, subtext, and a button back to Write a Post
  - Source: `prompts/feat8_productpage.md`
  - No schema changes — reuses the `posts` table + RLS policies from feat7 as-is.

## Not started

(none — every prompt in `prompts/` has been implemented; `prompts/feat6_productpage.md` is still empty)
