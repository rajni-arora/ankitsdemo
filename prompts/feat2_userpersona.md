# Prompt: Post-Login Welcome + Persona Setup Screen

Build the screen shown right after a user logs in to **LinkedinGhostwriter**. It has two parts: a welcome header, and a persona setup form.

## 1. Welcome Header

- Fetch the logged-in user's full name from Supabase (from the `profiles` table created at signup — First name + Last name).
- Display heading: **"Welcome, {Full Name}!"** (e.g. "Welcome, Ankit Pahuja!").
- If the name hasn't loaded yet, show a lightweight skeleton/loading state instead of "Welcome, undefined!".

## 2. Persona Setup Form

Subtext under the heading: "Set up your persona so we can tailor your content." Four fields, each a dropdown (single-select):

**Role**
- Founder / CEO
- C-Suite (CMO, CTO, CFO, COO)
- VP / Director
- Manager / Team Lead
- Individual Contributor
- Freelancer / Consultant
- Student / Fresher
- Career Switcher
- Recruiter / HR Professional
- Entrepreneur

**Industry**
- IT / Software
- Marketing / Advertising
- Finance / Fintech
- Sales
- Healthcare
- Education / EdTech
- E-commerce / Retail
- Real Estate
- Consulting
- HR / Recruiting
- Manufacturing
- Legal
- Non-profit
- Other

**Target Audience**
- Fellow Professionals / Peers
- Freshers / Job Seekers
- Founders & Entrepreneurs
- Recruiters / Hiring Managers
- Content Marketers
- Investors
- Clients / Prospects (B2B buyers)
- Students
- Industry Leaders / Thought Leaders

**Preferred Tone**
- Professional / Formal
- Conversational / Friendly
- Bold / Confident
- Witty / Humorous
- Inspirational / Motivational
- Data-driven / Analytical
- Storytelling / Narrative
- Contrarian / Provocative

- All four are required fields. Show a "Save persona" primary button, disabled until all four are selected.
- On save: upsert the values into a `personas` table in Supabase (see schema below), linked to the user's `auth.uid()`. Show a Sonner success toast ("Persona saved!") and redirect to the main dashboard. On failure, show an error toast.
- If the user already has a saved persona (returning visit), pre-fill the dropdowns with their existing selections and change the button label to "Update persona".

## 3. Database Schema — `personas` table

```sql
create table public.personas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  industry text not null,
  target_audience text not null,
  preferred_tone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.personas enable row level security;

create policy "Users can view their own persona"
  on public.personas for select
  using (auth.uid() = user_id);

create policy "Users can insert their own persona"
  on public.personas for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own persona"
  on public.personas for update
  using (auth.uid() = user_id);
```

- `unique (user_id)` enforces one persona per user — use `upsert` (`onConflict: 'user_id'`) from the client so repeat saves update rather than duplicate.
- Add a trigger or handle `updated_at` client-side on every upsert.
- These persona fields will be reused later (e.g. passed into OpenAI prompts for content generation), so store the raw dropdown values as plain text — don't encode them.

## 4. Styling — Color Reference

Use these exact Tailwind classes/hex values, consistent with the login/signup screens:

| Usage | Class | Hex |
|---|---|---|
| Headings ("Welcome, {name}!", brand name) | `text-zinc-900` | #18181b |
| Field labels (Role, Industry, etc.) | `text-zinc-700` | #3f3f46 |
| Helper/checkbox-adjacent text | `text-zinc-600` | #52525b |
| Subtext, secondary links | `text-zinc-500` | #71717a |
| Dropdown/input icons | `text-zinc-400` | #a1a1aa |
| Input/dropdown borders | `border-zinc-300` | #d4d4d8 |
| Page background | `bg-white` | #ffffff |

If this screen keeps the same split-screen layout with an illustration panel on the right, use:

| Usage | Class |
|---|---|
| Panel background | `bg-purple-700` |
| Floating icon badges | `bg-white/10` + `backdrop-blur-sm` |
| Heading text on panel | `text-white` |
| SVG head/shoulders shape | `fill="white"` / `stroke="white"`, opacity 0.08–0.9 |

## Implementation Notes

- Use Lucide React icons in each dropdown trigger (e.g. `User`, `Briefcase`, `Users`, `MessageSquare` for Role/Industry/Audience/Tone respectively).
- Build dropdowns as accessible `<select>`-based components or a headless combobox — keep them keyboard-navigable.
- This is a client component (`"use client"`); fetch/save via the Supabase JS client, respecting the RLS policies above.
- Wrap in existing Sonner `<Toaster />` for success/error feedback.