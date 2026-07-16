Database Schema & Styling Reference

posts table (for the Save button):

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  virality_score int,
  tone text,
  topic_prompt text,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "Users can view their own posts"
  on public.posts for select
  using (auth.uid() = user_id);

create policy "Users can insert their own posts"
  on public.posts for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on public.posts for delete
  using (auth.uid() = user_id);


- content = the saved post text, virality_score = the score shown on the card at save time, tone = the Post Tone pill selected, topic_prompt = the original "what do you want to post about" input, for traceability.
- This table is intentionally minimal for now — extend it when Screen 4 (Saved Posts dashboard) is built.

Styling — reuse the same tokens as the login/signup and persona screens, keep fonts, spacing, and button shapes identical across all screens:

Usage — Class — Hex
Headings ("Welcome back", brand name) — text-zinc-900 — #18181b
Field labels — text-zinc-700 — #3f3f46
"Remember me"-style secondary text — text-zinc-600 — #52525b
Subtext, links — text-zinc-500 — #71717a
Input/toolbar icons — text-zinc-400 — #a1a1aa
Input/card borders (default) — border-zinc-300 — #d4d4d8
Page background — bg-white — #ffffff

Illustration/purple-panel tokens (reuse only if this screen also carries a purple accent panel elsewhere):

Usage — Class
Panel background — bg-purple-700
Floating icon badges — bg-white/10 + backdrop-blur-sm
Heading text on panel — text-white
SVG head/shoulders shape — fill="white" / stroke="white", opacity 0.08–0.9

Buttons: same border-radius, height, and font-weight as the primary "Sign in" / "Generate Posts" buttons already built — don't introduce a new button style.
Use Lucide React icons throughout (sparkles, user, file, send, users, copy, bookmark/save) for visual consistency with earlier screens.