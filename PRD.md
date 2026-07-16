# PRD.md

## 1. Title & Overview

**Product name:** LinkedinGhostwriter

**One-line summary:** An AI-powered LinkedIn post generator that lets professionals and marketers set up a personal "voice" persona once and then generate, score, and save on-brand LinkedIn posts in seconds.

## 2. Problem Statement

Professionals and marketers know that consistent LinkedIn posting builds their personal brand and pipeline, but writing genuinely on-brand posts is slow and inconsistent:

- Drafting a good post from scratch takes 20–30 minutes, so most people post rarely or not at all.
- Generic AI writing tools produce generic output — they don't know the user's role, industry, audience, or tone, so posts read as bland and interchangeable.
- There's no quick way to judge whether a draft is actually likely to perform well before publishing it.
- Good drafts get lost in notes apps or chat threads instead of being kept somewhere reviewable.

This matters because LinkedIn is a primary channel for professional visibility and lead generation, and the effort-to-post ratio is the main thing stopping people from doing it consistently.

## 3. Goals & Objectives

**Primary goal:** Let a user go from "I have a topic" to "I have a publish-ready, on-brand LinkedIn post" in under a minute.

Success looks like:
- A new user can sign up, define their persona, and generate their first set of posts in a single sitting with no confusion about what to do next.
- Generated posts consistently reflect the user's configured role/industry/audience/tone rather than reading as generic AI output.
- Users save posts they like and can find them again later, so the tool becomes a lightweight content backlog, not a one-shot generator.
- The generation loop (topic → 3 variations → pick/save) is fast enough that users return to it repeatedly rather than treating it as a novelty.

**Non-goals (for this version):** publishing directly to LinkedIn, scheduling, team/multi-persona accounts, editing generated content in-app, analytics on real post performance.

## 4. Target Users / Personas

- **Individual professionals building a personal brand** — e.g., founders, consultants, engineers — who want to post regularly but don't have a writing habit or the time to develop one.
- **Marketers / social media managers** ghostwriting for executives or company pages, who need to produce on-voice content repeatedly for someone else's audience.
- **Job seekers / career changers** who want to increase their visibility in a specific industry and to a specific target audience but are unsure how to frame posts for that audience.

Common thread: they know *what* they want to talk about (a topic) but not *how* to phrase it for their specific professional voice and audience, and they want options to choose from rather than a single take-it-or-leave-it draft.

## 5. Requirements

### 5.1 Functional Requirements

**Must-have (implemented and part of the core loop):**
- Email/password sign-up and login (Supabase Auth), with a `profiles` row created on signup.
- Persona setup: role, industry, target audience, and preferred tone, captured via four required dropdowns; shown on every post-login visit and editable later from within the app.
- Persona used server-side to condition AI generation (no client-side prompt injection risk — the model call happens only in `app/api/generate-posts/route.ts`).
- Post generation: user enters a topic (300-char cap) and picks one of 5 tone presets, then requests generation.
- AI returns exactly 3 post variations, each with `content`, a `viralityScore` (0–100), and a `rationale` for that score.
- Generated posts displayed in a 3-column grid; highest-scoring variation visually highlighted.
- Copy-to-clipboard on any generated post.
- Save a generated post to the user's persistent library (`posts` table); a saved card is disabled after saving to prevent duplicate saves.
- Saved Posts screen: lists all saved posts (newest first) with a derived title, virality badge, tone, date, expandable preview, copy, and delete (with an "Undo" toast on delete).
- Persistent app navigation (sidebar) across all in-app screens, with the current section highlighted.
- Toast-based feedback (success/error) for all key actions (save persona, generate, save post, delete post, auth errors).
- Row-level security in Postgres so a user can only ever read/write their own `profiles`, `personas`, and `posts` rows.

**Nice-to-have (explicitly out of scope for this version, tracked as known gaps):**
- Skip persona setup automatically for returning users who already have a saved persona.
- Session refresh middleware (`middleware.ts`) for Supabase auth.
- Specific, non-generic sign-in error messages (currently a single generic "Invalid email or password" toast for all failure modes).
- Rollback/cleanup if the `profiles` insert fails after a successful `auth.signUp()`.
- Regenerate / edit / "try again" on already-generated post variations.
- Functional toolbar icons and Grammar/Clarity badges on the generation form (currently static placeholders by design).
- Pagination on Saved Posts (currently fetches all rows in one query).
- Versioned database migrations checked into the repo (schema currently lives only in the remote Supabase project).
- Direct publishing to LinkedIn and influencer tracking (present in the sidebar as visibly disabled "upcoming feature" entries).

### 5.2 Non-Functional Requirements

**Must-have:**
- All Supabase data access enforced by RLS — no endpoint or query may bypass a user's row-level scope.
- OpenAI API key and all AI calls stay server-side only; never exposed to the client.
- The generation API authenticates the caller from the session cookie — it must never trust a client-supplied user ID.
- The AI response is shape-validated server-side before being returned to the client (must be exactly 3 well-formed `{content, viralityScore, rationale}` objects).
- Core screens must be usable on mobile widths (sidebar collapses to a responsive drawer; the post grid collapses to 1 column).
- UI must give clear loading state during generation (form disabled while the request is in flight) since the OpenAI round-trip is the slowest step in the product.

**Nice-to-have:**
- Faster perceived generation latency (e.g., streaming partial results) — not implemented; currently a single blocking request/response.
- Formal automated test coverage — none currently exists; verification has been manual (`tsc --noEmit`, `eslint`, and manual route/browser checks).
- Structured logging/observability around AI call failures and latency.

## 6. User Flow / UX

**Primary flow (first-time user):**

```
/login (sign up)
   │
   ▼
Email confirmation required (no auto-session)
   │
   ▼
/login (sign in, confirmed)
   │
   ▼
/welcome  — persona setup (role, industry, audience, tone)
   │  (shown on every login, not just first time)
   ▼
/dashboard  — "Write a Post"
   │  persona summary bar + topic input + tone pill + Generate
   ▼
Generated Posts grid (3 variations, virality score + rationale each)
   │  Copy  |  Save
   ▼
/saved-posts  — review, expand, copy, or delete saved posts
```

**Supporting flow — editing persona later:**
```
Sidebar → "My Persona" → /dashboard/persona (pre-filled form, "Update persona") → saved in place, no redirect
```

**Key UX decisions:**
- The persona form is a single shared component (`PersonaForm`) reused by both first-run onboarding (`/welcome`, redirects to `/dashboard` on save) and the in-app editor (`/dashboard/persona`, stays in place on save) — one implementation, two contexts.
- The sidebar uses exact-path matching to highlight the active section; disabled "upcoming feature" items are visually inert (no hover state, no handler) so they don't look broken.
- The single top-scoring post variation gets a green border so the user has a fast default choice without reading all three rationales.
- Deleting a saved post is optimistic with an "Undo" toast rather than a confirmation dialog, favoring speed over friction.
- Two brand colors are used deliberately, not inconsistently: `purple-700` is the primary brand color (buttons, avatars, links); `blue-600` is reserved for active-nav state, the selected tone pill, and the primary Generate button.

*(No visual wireframes exist in the repo; UI structure is described above from the implemented component tree. A reference screenshot was used during build for the login/signup screen only.)*

## 7. Technical Considerations

**Architecture**
- Next.js 16 (App Router) + TypeScript + React 19, deployed on Vercel.
- Route groups: `app/(app)/` wraps all authenticated in-app screens (`/dashboard`, `/dashboard/persona`, `/saved-posts`) with one shared server-side auth gate and one `profiles` fetch, done once in `layout.tsx` rather than per page.
- `app/login`, `app/welcome`, and the root redirect at `app/page.tsx` sit outside that shell.
- Single API route (`app/api/generate-posts/route.ts`) is the only server-side integration point with OpenAI — authenticates via cookie-based Supabase server client, loads the caller's persona, calls `gpt-4o` via raw `fetch` (no SDK dependency), and validates the returned JSON shape before responding.

**Data / Auth**
- Supabase: Postgres + RLS + email/password auth, accessed via `@supabase/ssr` (browser client in `lib/supabase/client.ts`, cookie-based server client in `lib/supabase/server.ts`).
- Three tables: `profiles`, `personas` (1:1 with user, no DELETE policy), `posts` (no UPDATE policy — posts aren't edited post-generation). All RLS-scoped to `auth.uid()`.
- No versioned migrations in-repo; schema exists only in the live Supabase project — a known gap if the project needs to be reproduced or rolled back.

**Dependencies / constraints**
- `OPENAI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` must all point at the same Supabase project that holds the current schema/RLS — a mismatch has previously caused silent auth/save failures (see `TASKS.md`) and is the most likely source of "it's not saving" bugs.
- State management is local `useState` only — no global store or client-side cache layer, by design given the app's size.
- Styling: Tailwind CSS v4, `border-zinc-300` is the canonical border color across cards/inputs.
- No `middleware.ts` exists yet for Supabase session refresh — sessions rely on the cookie client without proactive refresh.

**Constraints/risks worth flagging**
- The generation flow is a single blocking OpenAI call; if `gpt-4o` latency spikes, the only feedback is a disabled form (no progress indication of *what* stage it's in).
- Sign-in error handling is deliberately generic today, which is good for security (doesn't leak which part of credentials was wrong) but bad for support/debuggability (masks legitimate issues like unconfirmed email).

## 8. Success Metrics / KPIs

Since there is no analytics instrumentation in the codebase today, these are the metrics this product should be instrumented to track going forward:

**Activation**
- % of signups that complete persona setup (`/welcome` → saved persona).
- % of users who generate at least one set of posts within their first session.

**Engagement / core loop health**
- Posts generated per active user per week.
- Save rate: saved posts ÷ generated posts (proxy for output quality/relevance).
- Average virality score of saved vs. non-saved posts (sanity-check that users prefer higher-scored variations).
- Return rate: % of users who come back to generate again within 7 days of their first generation.

**Retention / durability of value**
- Saved Posts library growth over time per user (is it becoming a real backlog, or a one-time try?).
- % of users who update their persona after initial setup (signal that they're refining rather than abandoning).

**Reliability**
- Generation success rate (successful 3-variation responses ÷ total generation requests) — surfaces OpenAI or schema-validation failures.
- Auth failure rate broken out by cause, once sign-in error messages are made specific (currently not measurable due to the generic error toast).

**North-star candidate:** number of posts saved per user per week — it combines activation (persona + first generation), quality (would only save posts worth keeping), and retention (recurring usage) into one number.