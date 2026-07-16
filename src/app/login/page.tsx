import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { IllustrationPanel } from "@/components/auth/illustration-panel";

export const metadata: Metadata = {
  title: "Sign in — LinkedinGhostwriter",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen w-full items-stretch justify-center bg-gradient-to-br from-[#0b1220] via-[#13224a] to-[#1b2a6b] p-0 md:p-4">
      <div className="flex w-full max-w-[1400px] gap-4">
        <div className="flex flex-1 items-center justify-center py-8 md:py-0">
          <AuthForm />
        </div>
        <IllustrationPanel />
      </div>
    </div>
  );
}
