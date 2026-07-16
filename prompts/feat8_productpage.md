Saved Posts Screen (Screen 4)

- Build the "Saved Posts" screen for LinkedinGhostwriter, reusing the same sidebar shell from the main product screen. Matches the reference layout: sidebar on the left, saved post cards on the right.

Sidebar
- Reuse the existing sidebar component exactly (same nav order, icons, disabled "Influencer Tracking" / "Publish to LinkedIn" buttons under "UPCOMING FEATURE", user avatar + full name at the bottom).
- "Saved Posts" nav item is now active/selected (blue background, white text) since this is the current screen.


Header
- Bookmark icon + "Saved Posts" heading (text-zinc-900, bold).
- Post count badge next to the heading, e.g. "1 post" (pill, muted background, text-zinc-600), showing the live count of the user's saved posts.


Saved Post Cards
Fetch all rows from the posts table (built earlier) where user_id = auth.uid(), ordered by created_at descending. Render each as a card:

- Top row: post title/first line (bold, text-zinc-900) on the left, virality score badge on the right — reuse the same badge style as the Generated Posts screen (green pill for high scores, e.g. 82/100).
- Below that: a small row with the saved tone as a pill (e.g. "Authoritative" — muted gray badge, text-zinc-600) and the saved date (text-zinc-500, e.g. "Jun 22, 2026", formatted from created_at).
- Below that: a 2–3 line truncated preview of the post content (text-zinc-600), with line-clamp-3 or similar so long posts don't blow out the card.
- "Click to read full post →" link (blue, small, underline-on-hover) — opens a modal or expands the card in place to show the full content text.
- Footer row: "Copy" button (copies full post content to clipboard, confirm via Sonner toast) and "Delete" button (trash icon).
    - Delete: confirm before deleting (simple confirm dialog or Sonner action toast   with "Undo"), then remove the row from Supabase (delete().eq('id', postId)), and remove the card from the list optimistically.


Empty State
- If the user has zero saved posts, show a centered empty state: bookmark icon (muted), "No saved posts yet" heading, subtext "Posts you save from the Write a Post screen will show up here.", with a button/link back to "Write a Post".


Data Layer
- Query: supabase.from('posts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).
- Delete respects the existing RLS policy (auth.uid() = user_id) already defined on posts — no schema changes needed.
- If a "title" isn't already stored on the posts row, derive the card's bold first line from the first sentence/line of content (e.g. split on the first newline or period) rather than adding a new column.


Styling — reuse existing tokens, no new patterns:
Usage — Class — Hex
Heading, post title — text-zinc-900 — #18181b
Tone pill, count badge text — text-zinc-600 — #52525b
Date, preview text — text-zinc-500 — #71717a
Card icons — text-zinc-400 — #a1a1aa
Card borders — border-zinc-300 — #d4d4d8
Page background — bg-white — #ffffff
High virality score badge — green background/text (same green used for the highlighted card on the generation screen)


- Buttons ("Copy", "Delete"): same size, border-radius, and font-weight as buttons on the Write a Post screen — white background, zinc border, icon + label.
- Use Lucide React icons: Bookmark (header), Copy, Trash2 (Delete).
- Keep card layout as a single column list (not a grid), matching the reference — cards stack vertically, full width up to a max content width.
