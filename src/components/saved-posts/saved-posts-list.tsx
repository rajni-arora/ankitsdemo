"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Bookmark, Copy, Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const UNDO_WINDOW_MS = 4000;

type SavedPost = {
  id: string;
  content: string;
  virality_score: number | null;
  tone: string | null;
  created_at: string;
};

function derivePostTitle(content: string): string {
  const newlineIndex = content.indexOf("\n");
  const periodIndex = content.indexOf(".");
  let cut = content.length;
  if (newlineIndex !== -1) cut = Math.min(cut, newlineIndex);
  if (periodIndex !== -1) cut = Math.min(cut, periodIndex + 1);
  const title = content.slice(0, cut).trim();
  return title || content.trim();
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function insertSorted(posts: SavedPost[], post: SavedPost): SavedPost[] {
  return [...posts, post].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function SavedPostsList() {
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<SavedPost[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || !active) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("posts")
        .select("id, content, virality_score, tone, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!active) return;

      setPosts(data ?? []);
      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCopy(content: string) {
    navigator.clipboard.writeText(content);
    toast.success("Post copied to clipboard!");
  }

  function handleDelete(post: SavedPost) {
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    if (expandedId === post.id) setExpandedId(null);

    const timeoutId = setTimeout(async () => {
      const { error } = await supabase
        .from("posts")
        .delete()
        .eq("id", post.id);

      if (error) {
        setPosts((prev) => insertSorted(prev, post));
        toast.error("Couldn't delete this post.");
      }
    }, UNDO_WINDOW_MS);

    toast("Post deleted", {
      action: {
        label: "Undo",
        onClick: () => {
          clearTimeout(timeoutId);
          setPosts((prev) => insertSorted(prev, post));
        },
      },
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col gap-6 p-8">
      <div className="flex items-center gap-3">
        <Bookmark className="h-5 w-5 text-zinc-900" />
        <h1 className="text-2xl font-bold text-zinc-900">Saved Posts</h1>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600">
          {posts.length} {posts.length === 1 ? "post" : "posts"}
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <Bookmark className="h-10 w-10 text-zinc-300" />
          <h2 className="text-lg font-semibold text-zinc-900">
            No saved posts yet
          </h2>
          <p className="max-w-sm text-sm text-zinc-500">
            Posts you save from the Write a Post screen will show up here.
          </p>
          <Link
            href="/dashboard"
            className="mt-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
          >
            Write a Post
          </Link>
        </div>
      ) : (
        <div className="flex max-w-3xl flex-col gap-4">
          {posts.map((post) => {
            const isExpanded = expandedId === post.id;
            const title = derivePostTitle(post.content);

            return (
              <div
                key={post.id}
                className="flex flex-col gap-3 rounded-xl border border-zinc-300 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-zinc-900">{title}</p>
                  {post.virality_score != null && (
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      {post.virality_score}/100
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {post.tone && (
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-medium text-zinc-600">
                      {post.tone}
                    </span>
                  )}
                  <span className="text-zinc-500">
                    {formatDate(post.created_at)}
                  </span>
                </div>

                <p
                  className={`whitespace-pre-wrap text-sm text-zinc-600 ${
                    isExpanded ? "" : "line-clamp-3"
                  }`}
                >
                  {post.content}
                </p>

                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : post.id)}
                  className="w-fit text-sm font-medium text-blue-600 hover:underline"
                >
                  {isExpanded ? "Show less" : "Click to read full post →"}
                </button>

                <div className="mt-1 flex items-center gap-2 border-t border-zinc-200 pt-3">
                  <button
                    type="button"
                    onClick={() => handleCopy(post.content)}
                    className="flex items-center gap-2 rounded-lg border border-zinc-300 py-2.5 px-3.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50"
                  >
                    <Copy className="h-4 w-4 text-zinc-400" />
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className="flex items-center gap-2 rounded-lg border border-zinc-300 py-2.5 px-3.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50"
                  >
                    <Trash2 className="h-4 w-4 text-zinc-400" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
