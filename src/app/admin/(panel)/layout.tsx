import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/sidebar";
import { PanelSkeleton } from "@/components/admin/skeletons";
import { requireAdmin } from "@/lib/auth";

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <AdminSidebar />
      <main className="min-w-0 flex-1">
        <Suspense fallback={<PanelSkeleton />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </main>
    </div>
  );
}
