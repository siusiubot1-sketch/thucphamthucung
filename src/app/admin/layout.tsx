import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AdminNav } from "@/components/admin/admin-nav";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

/** Khu quản trị — chỉ ADMIN truy cập. */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/dang-nhap?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-dvh bg-muted/20">
      {/* Topbar */}
      <header className="glass sticky top-0 z-40">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <Logo />
          <Badge variant="secondary" className="hidden sm:inline-flex">
            Quản trị
          </Badge>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {session.user.name}
            </span>
          </div>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[256px_1fr]">
        {/* Sidebar */}
        <aside className="border-b border-border/60 bg-card lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:border-b-0 lg:border-r">
          <AdminNav />
        </aside>

        {/* Nội dung */}
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
