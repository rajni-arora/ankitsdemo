"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Persona = {
  role: string;
  industry: string;
  target_audience: string;
};

export function DashboardHeader() {
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState<string | null>(null);
  const [persona, setPersona] = useState<Persona | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const [{ data: profile }, { data: personaRow }] = await Promise.all([
        supabase
          .from("profiles")
          .select("first_name, last_name")
          .eq("id", user.id)
          .single(),
        supabase
          .from("personas")
          .select("role, industry, target_audience")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      if (!active) return;

      if (profile) {
        setFullName(`${profile.first_name} ${profile.last_name}`);
      }
      setPersona(personaRow ?? null);
      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-4 p-8 pb-0">
      <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700">
          <Sparkles className="h-4 w-4" />
        </div>
        {loading ? (
          <div className="h-4 w-64 animate-pulse rounded bg-zinc-200" />
        ) : persona ? (
          <p className="text-sm text-zinc-700">
            Writing as a <span className="font-medium">{persona.role}</span>{" "}
            in <span className="font-medium">{persona.industry}</span> ·
            Audience:{" "}
            <span className="font-medium">{persona.target_audience}</span>
          </p>
        ) : (
          <Link
            href="/persona"
            className="flex items-center gap-1 text-sm font-medium text-purple-700 hover:text-purple-600"
          >
            Set up your persona to personalize your posts
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <h1 className="text-2xl font-semibold text-zinc-900">
        {loading ? (
          <span className="inline-block h-7 w-72 animate-pulse rounded bg-zinc-200 align-middle" />
        ) : (
          <>⚡ Welcome back, {fullName} 👋</>
        )}
      </h1>
    </div>
  );
}
