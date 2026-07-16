import { Briefcase, MessageSquare, User, Users } from "lucide-react";

export function PersonaIllustrationPanel() {
  return (
    <div className="relative hidden md:flex flex-1 overflow-hidden rounded-3xl bg-purple-700">
      <svg
        className="absolute -right-24 -bottom-24 h-[32rem] w-[32rem]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="70" r="40" fill="white" opacity="0.1" />
        <path
          d="M20 190 C20 130 60 110 100 110 C140 110 180 130 180 190"
          fill="white"
          opacity="0.08"
        />
        <circle
          cx="100"
          cy="70"
          r="40"
          stroke="white"
          strokeWidth="1"
          opacity="0.2"
        />
      </svg>

      <div className="relative z-10 flex flex-col justify-between p-12 lg:p-16 text-white">
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur-sm">
            <User className="h-4 w-4" />
            Role
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur-sm">
            <Briefcase className="h-4 w-4" />
            Industry
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur-sm">
            <Users className="h-4 w-4" />
            Audience
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur-sm">
            <MessageSquare className="h-4 w-4" />
            Tone
          </div>
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl lg:text-4xl font-semibold leading-tight text-white">
            Tell us who you&apos;re writing for
          </h2>
          <p className="mt-4 text-white/70 text-lg">
            A few quick details help us tailor every generated post to your
            voice and audience.
          </p>
        </div>
      </div>
    </div>
  );
}
