import { PenLine, Sparkles } from "lucide-react";

export function IllustrationPanel() {
  return (
    <div className="relative hidden md:flex flex-1 overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b2a6b] via-[#22347f] to-[#3b4fb8]">
      <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-indigo-400/30 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-purple-400/20 blur-3xl" />
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle,#fff_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="relative z-10 flex flex-col justify-between p-12 lg:p-16 text-white">
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/80 backdrop-blur-sm">
          <Sparkles className="h-4 w-4" />
          AI-powered ghostwriting
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl lg:text-4xl font-semibold leading-tight">
            Turn your expertise into scroll-stopping LinkedIn posts
          </h2>
          <p className="mt-4 text-white/70 text-lg">
            Set up your persona once, and generate on-brand post variations —
            scored for virality — in seconds.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <PenLine className="h-6 w-6" />
          </div>
          <p className="text-sm text-white/70">
            Every post comes with a virality score and the reasoning behind
            it, so you know why it works before you publish.
          </p>
        </div>
      </div>
    </div>
  );
}
