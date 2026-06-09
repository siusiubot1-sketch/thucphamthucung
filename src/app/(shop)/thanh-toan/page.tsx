import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thanh toán" };

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) redirect("/dang-nhap?callbackUrl=/thanh-toan");

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="container-app py-8">
      <h1 className="mb-6 font-display text-2xl font-extrabold sm:text-3xl">
        Thanh toán
      </h1>
      <CheckoutView addresses={addresses} />
    </div>
  );
}
