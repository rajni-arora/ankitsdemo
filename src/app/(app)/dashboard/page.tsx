import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { PostGenerationForm } from "@/components/dashboard/post-generation-form";

export const metadata: Metadata = {
  title: "Write a Post — LinkedinGhostwriter",
};

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col pb-8">
      <DashboardHeader />
      <PostGenerationForm />
    </div>
  );
}
