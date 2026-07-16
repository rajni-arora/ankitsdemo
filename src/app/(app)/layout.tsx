import { Sidebar } from "@/components/layout/sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
