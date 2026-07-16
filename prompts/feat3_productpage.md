Layout & Sidebar Navigation

Build the app shell for the main product screen: a fixed left sidebar + main content area, matching the reference screenshot.

Sidebar (top to bottom):


"Write a Post" — primary nav item, active/selected state (blue background, white text, sparkle icon), links to this screen.
"My Persona" — nav item (user icon), links to the persona view/edit screen (see Part 2 notes below for what lives there).
"Saved Posts" — nav item (document icon). No dashboard exists yet for this — just wire the nav link as a placeholder route; the actual saved-posts list is out of scope (will be built as Screen 4).
Spacer, then an "UPCOMING FEATURE" label (small, uppercase, muted) followed by two disabled buttons: "Influencer Tracking" (users icon) and "Publish to LinkedIn" (send icon). Disabled state: reduced opacity, cursor-not-allowed, no click handler, no hover effect.
Bottom: user account row — circular avatar showing the user's initials (e.g. "AP" derived from First name + Last name in profiles), and their full name next to it (e.g. "Ankit Pahuja").
Fetch full name and initials from the Supabase profiles table for the logged-in user; compute initials client-side from first/last name.


Keep this sidebar persistent — reuse it as the shared layout for My Persona and Saved Posts screens too.
