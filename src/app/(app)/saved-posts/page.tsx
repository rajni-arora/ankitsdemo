import type { Metadata } from "next";
import { SavedPostsList } from "@/components/saved-posts/saved-posts-list";

export const metadata: Metadata = {
  title: "Saved Posts — LinkedinGhostwriter",
};

export default function SavedPostsPage() {
  return <SavedPostsList />;
}
