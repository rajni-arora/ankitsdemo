import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const TONE_OPTIONS = [
  "Authoritative",
  "Conversational",
  "Inspirational",
  "Data-Driven",
  "Storytelling",
];

const MAX_TOPIC_LENGTH = 300;

type GeneratedPost = {
  content: string;
  viralityScore: number;
  rationale: string;
};

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const topic = typeof body?.topic === "string" ? body.topic.trim() : "";
  const tone = typeof body?.tone === "string" ? body.tone : "";

  if (!topic || topic.length > MAX_TOPIC_LENGTH) {
    return NextResponse.json(
      { error: `Topic is required and must be ${MAX_TOPIC_LENGTH} characters or fewer` },
      { status: 400 }
    );
  }

  if (!TONE_OPTIONS.includes(tone)) {
    return NextResponse.json({ error: "Invalid post tone" }, { status: 400 });
  }

  const { data: persona } = await supabase
    .from("personas")
    .select("role, industry, target_audience, preferred_tone")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!persona) {
    return NextResponse.json(
      { error: "Set up your persona before generating posts" },
      { status: 400 }
    );
  }

  const systemPrompt = `You are an expert LinkedIn ghostwriter. You write posts in the voice of a specific persona and always respond with strict JSON matching the requested schema.`;

  const userPrompt = `Write 3 distinct LinkedIn post variations.

Persona:
- Role: ${persona.role}
- Industry: ${persona.industry}
- Target audience: ${persona.target_audience}
- Preferred tone: ${persona.preferred_tone}

Post tone for this request: ${tone}
Topic / brief: ${topic}

Each post should be written fully in the persona's voice, refined by the requested post tone, and tailored to the target audience. Keep each post appropriate for LinkedIn (no hashtags spam, no markdown).

Respond with JSON only, matching this exact shape:
{
  "posts": [
    { "content": string, "viralityScore": number (0-100), "rationale": string (1-2 sentences on why this post could perform well) },
    ...
  ]
}
The "posts" array must contain exactly 3 items.`;

  let completion: Response;
  try {
    completion = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach the AI provider" },
      { status: 502 }
    );
  }

  if (!completion.ok) {
    return NextResponse.json(
      { error: "AI provider returned an error" },
      { status: 502 }
    );
  }

  const completionJson = await completion.json();
  const rawContent = completionJson?.choices?.[0]?.message?.content;

  let posts: GeneratedPost[] | undefined;
  try {
    posts = JSON.parse(rawContent)?.posts;
  } catch {
    posts = undefined;
  }

  if (!Array.isArray(posts) || posts.length !== 3) {
    return NextResponse.json(
      { error: "AI provider returned an unexpected response" },
      { status: 502 }
    );
  }

  return NextResponse.json({ posts });
}
