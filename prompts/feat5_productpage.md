Post Generation Form

Below the welcome heading, build the post-input card:


Label: "What do you want to post about?" with a live character counter (e.g. "39 / 300") aligned top-right.
Toolbar row above the textarea with icon buttons (grid/layout, copy, text, file, emoji) — these can be placeholder/no-op for now unless specified otherwise.
Multi-line text input (textarea) for the post topic/brief, max length 300 characters, with a small badge/indicator pair at the bottom-right of the textarea (e.g. quality or grammar check indicators) — placeholder UI, non-functional for now.
"Post Tone" label + a row of pill/segmented buttons: Authoritative, Conversational, Inspirational, Data-Driven, Storytelling. Single-select, selected state = filled blue background, white text; unselected = white background, zinc border and text.
Full-width primary "✨ Generate Posts" button (blue, white text, sparkle icon) below the tone selector.


Generation logic:


On click, call the OpenAI API (gpt-4o) to generate 3 post variations.
Before calling the LLM, fetch the user's saved personas row and inject role, industry, target_audience, and preferred_tone into the system/user prompt so every generated post is written in that persona's voice and for that audience — the topic text and the selected "Post Tone" pill refine tone for that specific post, on top of the base persona.
Show a loading state on the button while generation is in progress; disable the button and textarea during the call.