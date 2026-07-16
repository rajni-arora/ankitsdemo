Header Bar + Persona Summary + My Persona Edit View

Top persona bar (thin white card above the main panel):


Small circular icon + text: "Writing as a {role} in {industry} · Audience: {target_audience}", pulling live values from the user's saved row in the personas table (built in the previous prompt).
If no persona is saved yet, show a prompt/CTA instead: "Set up your persona to personalize your posts →" linking to My Persona.


Welcome heading:


"⚡ Welcome back, {Full Name} 👋" — full name pulled from profiles, same source as the sidebar.


My Persona screen (linked from sidebar):


Reuse the persona form built earlier (Role / Industry / Target Audience / Preferred Tone dropdowns).
On load, pre-fill all four dropdowns with the user's existing saved values from personas.
Let the user change any field and click "Update persona" to upsert the row (onConflict: user_id), same table/RLS as before.
Show current saved values clearly (e.g. as selected dropdown state, not just placeholder text) so the user can see what's on file before editing.
