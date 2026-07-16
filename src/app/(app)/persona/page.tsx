import type { Metadata } from "next";
import { PersonaSetup } from "@/components/persona/persona-setup";
import { PersonaIllustrationPanel } from "@/components/persona/persona-illustration-panel";

export const metadata: Metadata = {
  title: "Set up your persona — LinkedinGhostwriter",
};

export default function PersonaPage() {
  return (
    <div className="flex min-h-screen w-full items-stretch justify-center bg-white p-0 md:p-4">
      <div className="flex w-full max-w-[1400px] gap-4">
        <div className="flex flex-1 items-center justify-center py-8 md:py-0">
          <PersonaSetup />
        </div>
        <PersonaIllustrationPanel />
      </div>
    </div>
  );
}
