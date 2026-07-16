"use client";

import { useState, type ComponentType } from "react";
import { toast } from "sonner";
import {
  Bookmark,
  BookmarkCheck,
  Copy,
  File,
  LayoutGrid,
  Loader2,
  Smile,
  Sparkles,
  Type,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const MAX_TOPIC_LENGTH = 300;

const TONE_OPTIONS = [
  "Authoritative",
  "Conversational",
  "Inspirational",
  "Data-Driven",
  "Storytelling",
];

const TOOLBAR_ICONS: { label: string; icon: ComponentType<{ className?: string }> }[] = [
  { label: "Layout", icon: LayoutGrid },
  { label: "Copy", icon: Copy },
  { label: "Text formatting", icon: Type },
  { label: "Attach file", icon: File },
  { label: "Insert emoji", icon: Smile },
];

type GeneratedPost = {
  content: string;
  viralityScore: number;
  rationale: string;
};

export function PostGenerationForm() {
  const supabase = createClient();

  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const [results, setResults] = useState<GeneratedPost[] | null>(null);
  const [generatedFor, setGeneratedFor] = useState<{
    topic: string;
    tone: string;
  } | null>(null);
  const [savedIndexes, setSavedIndexes] = useState<Set<number>>(new Set());
  const [savingIndex, setSavingIndex] = useState<number | null>(null);

  const canGenerate = Boolean(topic.trim()) && Boolean(tone) && !generating;

  async function handleGenerate() {
    if (!canGenerate || !tone) return;

    setGenerating(true);
    try {
      const res = await fetch("/api/generate-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, tone }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(
          data.error ?? "Couldn't generate posts. Please try again."
        );
        return;
      }

      setResults(data.posts);
      setGeneratedFor({ topic, tone });
      setSavedIndexes(new Set());
      toast.success(`Generated ${data.posts.length} post variations!`);
    } catch {
      toast.error("Couldn't generate posts. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave(index: number) {
    if (!results || !generatedFor) return;

    setSavingIndex(index);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You need to be signed in to save posts.");
      setSavingIndex(null);
      return;
    }

    const post = results[index];
    const { error } = await supabase.from("posts").insert({
      user_id: user.id,
      content: post.content,
      virality_score: Math.round(post.viralityScore),
      tone: generatedFor.tone,
      topic_prompt: generatedFor.topic,
    });

    setSavingIndex(null);

    if (error) {
      toast.error("Couldn't save this post. Please try again.");
      return;
    }

    setSavedIndexes((prev) => new Set(prev).add(index));
    toast.success("Post saved!");
  }

  return (
    <>
      <div className="mx-8 mt-6 flex flex-col gap-4 rounded-xl border border-zinc-300 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-zinc-700">
            What do you want to post about?
          </label>
          <span className="text-xs text-zinc-400">
            {topic.length} / {MAX_TOPIC_LENGTH}
          </span>
        </div>

        <div className="flex items-center gap-1 border-b border-zinc-200 pb-3">
          {TOOLBAR_ICONS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div className="relative">
          <textarea
            value={topic}
            onChange={(e) =>
              setTopic(e.target.value.slice(0, MAX_TOPIC_LENGTH))
            }
            maxLength={MAX_TOPIC_LENGTH}
            disabled={generating}
            placeholder="e.g. Lessons learned from shipping our first AI feature"
            rows={5}
            className="w-full resize-none rounded-lg border border-zinc-300 bg-zinc-50 p-3 pb-9 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <div className="pointer-events-none absolute bottom-2.5 right-3 flex gap-1.5">
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
              Grammar ✓
            </span>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
              Clarity ✓
            </span>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-zinc-700">
            Post Tone
          </label>
          <div className="flex flex-wrap gap-2">
            {TONE_OPTIONS.map((option) => {
              const isSelected = tone === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTone(option)}
                  disabled={generating}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={!canGenerate}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Posts
            </>
          )}
        </button>
      </div>

      {results && (
        <div className="mx-8 mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {results.map((post, index) => {
            const isSaved = savedIndexes.has(index);
            const isSaving = savingIndex === index;
            return (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-xl border border-zinc-300 bg-white p-5 shadow-sm"
              >
                <span className="w-fit rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  {Math.round(post.viralityScore)}/100 Virality Score
                </span>
                <p className="whitespace-pre-wrap text-sm text-zinc-900">
                  {post.content}
                </p>
                <p className="text-xs text-zinc-500">{post.rationale}</p>
                <button
                  type="button"
                  onClick={() => handleSave(index)}
                  disabled={isSaved || isSaving}
                  className="mt-auto flex items-center justify-center gap-2 rounded-lg border border-zinc-300 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-700"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : isSaved ? (
                    <>
                      <BookmarkCheck className="h-4 w-4" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      Save
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
