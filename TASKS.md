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
  - Source: `.claude/prompts/feat1_loginsignup.md`

- [x] **Post-login welcome + Persona setup** (`/persona`) — welcome header + 4-field persona form
  - [x] `src/components/persona/persona-setup.tsx` — fetches `profiles` name + existing `personas` row, dropdowns (Role/Industry/Audience/Tone), upsert on save, loading skeleton, pre-fill + "Update persona" for returning users
  - [x] `src/components/persona/persona-illustration-panel.tsx` — static decorative right panel (`bg-purple-700`)
  - [x] `personas` table (`user_id` FK → `auth.users.id`, unique per user) with RLS (`auth.uid() = user_id`), upserted via `onConflict: 'user_id'`
  - [x] Redirects: unauthenticated → `/login`; on save → `/dashboard`
  - [x] Login/signup (`auth-form.tsx`) now redirects to `/persona` instead of `/`
  - [x] `src/app/dashboard/page.tsx` — minimal placeholder ("Dashboard coming soon") so the post-save redirect resolves
  - Source: `.claude/prompts/feat2_userpersona.md`
  - Note: this screen's spec calls for a light theme (`bg-white`, `zinc-900` text) "consistent with the login/signup screens", but login/signup was built dark-themed per an explicit design override in that session — the two screens now have intentionally different palettes.

## Not started

- [ ] **AI post generation** — `app/api/generate-posts/route.ts`, server-side `fetch` to OpenAI `gpt-4o` Chat Completions, returns 3 variations each with a virality score + rationale
- [ ] **Save posts** — persist selected generated posts to Postgres
- [ ] **Saved Posts screen** — dedicated page to review previously saved posts
- [ ] **Real dashboard** — `/dashboard` is currently just a placeholder; needs the actual authenticated landing page once persona/generation exist
