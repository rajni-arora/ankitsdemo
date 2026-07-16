"use client";

import { useEffect, useState, type ComponentType } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Briefcase, ChevronDown, MessageSquare, User, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const ROLE_OPTIONS = [
  "Founder / CEO",
  "C-Suite (CMO, CTO, CFO, COO)",
  "VP / Director",
  "Manager / Team Lead",
  "Individual Contributor",
  "Freelancer / Consultant",
  "Student / Fresher",
  "Career Switcher",
  "Recruiter / HR Professional",
  "Entrepreneur",
];

const INDUSTRY_OPTIONS = [
  "IT / Software",
  "Marketing / Advertising",
  "Finance / Fintech",
  "Sales",
  "Healthcare",
  "Education / EdTech",
  "E-commerce / Retail",
  "Real Estate",
  "Consulting",
  "HR / Recruiting",
  "Manufacturing",
  "Legal",
  "Non-profit",
  "Other",
];

const AUDIENCE_OPTIONS = [
  "Fellow Professionals / Peers",
  "Freshers / Job Seekers",
  "Founders & Entrepreneurs",
  "Recruiters / Hiring Managers",
  "Content Marketers",
  "Investors",
  "Clients / Prospects (B2B buyers)",
  "Students",
  "Industry Leaders / Thought Leaders",
];

const TONE_OPTIONS = [
  "Professional / Formal",
  "Conversational / Friendly",
  "Bold / Confident",
  "Witty / Humorous",
  "Inspirational / Motivational",
  "Data-driven / Analytical",
  "Storytelling / Narrative",
  "Contrarian / Provocative",
];

type FieldSelectProps = {
  label: string;
  icon: ComponentType<{ className?: string }>;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
};

function FieldSelect({
  label,
  icon: Icon,
  value,
  onChange,
  options,
  placeholder,
}: FieldSelectProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-700">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-9 text-sm text-zinc-900 outline-none focus:border-purple-500"
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
      </div>
    </div>
  );
}

export function PersonaSetup() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [isUpdate, setIsUpdate] = useState(false);

  const [role, setRole] = useState("");
  const [industry, setIndustry] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("");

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

      if (!active) return;
      setUserId(user.id);

      const [{ data: profile }, { data: persona }] = await Promise.all([
        supabase
          .from("profiles")
          .select("first_name, last_name")
          .eq("id", user.id)
          .single(),
        supabase
          .from("personas")
          .select("role, industry, target_audience, preferred_tone")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      if (!active) return;

      if (profile) {
        setFullName(`${profile.first_name} ${profile.last_name}`);
      }

      if (persona) {
        setRole(persona.role);
        setIndustry(persona.industry);
        setAudience(persona.target_audience);
        setTone(persona.preferred_tone);
        setIsUpdate(true);
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canSave = Boolean(role && industry && audience && tone) && !saving;

  async function handleSave() {
    if (!userId || !role || !industry || !audience || !tone) return;

    setSaving(true);
    const { error } = await supabase.from("personas").upsert(
      {
        user_id: userId,
        role,
        industry,
        target_audience: audience,
        preferred_tone: tone,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    setSaving(false);

    if (error) {
      toast.error("Couldn't save your persona. Please try again.");
      return;
    }

    toast.success("Persona saved!");
    router.push("/dashboard");
  }

  return (
    <div className="flex w-full flex-col md:w-[440px] lg:w-[480px] p-8 lg:p-12">
      <div>
        {loading ? (
          <div className="h-9 w-64 animate-pulse rounded bg-zinc-200" />
        ) : (
          <h1 className="text-2xl font-semibold text-zinc-900">
            Welcome, {fullName}!
          </h1>
        )}
        <p className="mt-2 text-sm text-zinc-500">
          Set up your persona so we can tailor your content.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-5">
        <FieldSelect
          label="Role"
          icon={User}
          value={role}
          onChange={setRole}
          options={ROLE_OPTIONS}
          placeholder="Select your role"
        />
        <FieldSelect
          label="Industry"
          icon={Briefcase}
          value={industry}
          onChange={setIndustry}
          options={INDUSTRY_OPTIONS}
          placeholder="Select your industry"
        />
        <FieldSelect
          label="Target Audience"
          icon={Users}
          value={audience}
          onChange={setAudience}
          options={AUDIENCE_OPTIONS}
          placeholder="Select your audience"
        />
        <FieldSelect
          label="Preferred Tone"
          icon={MessageSquare}
          value={tone}
          onChange={setTone}
          options={TONE_OPTIONS}
          placeholder="Select your tone"
        />

        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className="mt-2 w-full rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
        >
          {saving ? "Saving..." : isUpdate ? "Update persona" : "Save persona"}
        </button>
      </div>
    </div>
  );
}
