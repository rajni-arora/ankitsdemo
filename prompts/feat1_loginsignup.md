Prompt: LinkedinGhostwriter Login / Signup Page

Build a combined Login / Signup page for LinkedinGhostwriter using the tech stack below. Follow the reference design exactly (split-screen layout: form on the left, illustration panel on the right).

Tech Stack

LayerTechnologyFrameworkNext.js 16, App Router, TypeScriptAIOpenAI API, model gpt-4oAuth + DatabaseSupabase — email/password + PostgreSQL + RLSStylingTailwind CSSIconsLucide ReactToastsSonnerDeploymentVercel

Layout & Branding


Left panel (white background): logo mark + "LinkedinGhostwriter" wordmark top-left, replacing "TheCubeFactory" from the reference.
Right panel: purple background illustration panel, same style as the reference image.
Do not include a "Sign in with Google" button.
Toggle between two modes on the same page: Sign in and Sign up, with a link at the bottom to switch ("Don't have an account? Sign up" / "Already have an account? Sign in").


Sign In Mode


Heading: "Welcome back", subtext: "Please enter your details"
Fields: Email address, Password
"Remember for 30 days" checkbox + "Forgot password" link
"Sign in" primary button (purple, full width)
On submit: call Supabase signInWithPassword({ email, password }).

Success → redirect to dashboard/home.
Failure → show error via Sonner toast (e.g. "Invalid email or password").





Sign Up Mode


Heading: "Create an account", subtext: "Please enter your details"
Fields: First name, Last name, Email address, Password
"Sign up" primary button (purple, full width)
On submit:

Call Supabase signUp({ email, password }).
On success, insert First name and Last name (plus the returned user.id) into a profiles table in PostgreSQL, linked via a foreign key to auth.users.
Enable Row Level Security (RLS) on profiles so each user can only read/write their own row (policy: auth.uid() = id).
Show success toast and redirect to sign-in (or straight to dashboard if email confirmation is disabled).



Failure → show error via Sonner toast (e.g. "Email already registered").





Implementation Notes


Use the Supabase JS client (@supabase/supabase-js or @supabase/ssr for App Router) with env vars NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
Build the form as a client component ("use client") with controlled inputs and basic client-side validation (required fields, valid email format, password min length).
Use Lucide React icons for input decorations (mail, lock icons) if desired, matching the reference's clean, minimal input style.
Use Tailwind for the split-screen responsive layout: form column full-width on mobile, illustration panel hidden below md breakpoint.
Wrap the app (or this route) with Sonner's <Toaster /> for toast notifications.
Keep the illustration panel as a static SVG/illustration component (purple background, line-art icons, character graphic) — no functional requirements, purely visual per the reference image.