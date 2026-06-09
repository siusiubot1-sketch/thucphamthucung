import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AccountNav } from "@/components/account/account-nav";

export const dynamic = "force-dynamic";

/** Khu vực tài khoản — yêu cầu đăng nhập, có sidebar điều hướng. */
export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/dang-nhap?callbackUrl=/tai-khoan");
  }

  return (
    <div className="container-app py-8">
      <h1 className="mb-6 font-display text-2xl font-extrabold sm:text-3xl">
        Tài khoản của tôi
      </h1>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <AccountNav />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
