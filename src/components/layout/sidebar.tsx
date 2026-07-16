"use client";

import { useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, PenLine, Send, Sparkles, User, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type IconType = ComponentType<{ className?: string }>;

const NAV_ITEMS: { label: string; href: string; icon: IconType }[] = [
  { label: "Write a Post", href: "/dashboard", icon: Sparkles },
  { label: "My Persona", href: "/persona", icon: User },
  { label: "Saved Posts", href: "/saved-posts", icon: FileText },
];

const UPCOMING_ITEMS: { label: string; icon: IconType }[] = [
  { label: "Influencer Tracking", icon: Users },
  { label: "Publish to LinkedIn", icon: Send },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState<string | null>(null);
  const [initials, setInitials] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name")
        .eq("id", user.id)
        .single();

      if (!active || !profile) return;

      setFullName(`${profile.first_name} ${profile.last_name}`);
      setInitials(
        `${profile.first_name?.[0] ?? ""}${profile.last_name?.[0] ?? ""}`.toUpperCase()
      );
    }

    load();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex items-center gap-2 px-6 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600">
          <PenLine className="h-4 w-4 text-white" />
        </div>
        <span className="text-base font-semibold text-zinc-900">
          LinkedinGhostwriter
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-3">
        <div className="px-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">
          Upcoming feature
        </div>
        <div className="mt-2 flex flex-col gap-1">
          {UPCOMING_ITEMS.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-400 opacity-50"
            >
              <Icon className="h-4 w-4" />
              {label}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-zinc-200 px-6 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-semibold text-purple-700">
          {initials || "—"}
        </div>
        <span className="truncate text-sm font-medium text-zinc-900">
          {fullName ?? ""}
        </span>
      </div>
    </aside>
  );
}
