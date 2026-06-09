import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  SubscriptionList,
  type SubscriptionData,
} from "@/components/account/subscription-list";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Giao định kỳ của tôi" };

export default async function MySubscriptionsPage() {
  const session = await auth();
  const subs = await prisma.subscription.findMany({
    where: { userId: session!.user.id },
    orderBy: [{ status: "asc" }, { nextDate: "asc" }],
    include: {
      product: { select: { name: true, slug: true } },
      variant: { select: { name: true, price: true } },
    },
  });

  const data: SubscriptionData[] = subs.map((s) => ({
    id: s.id,
    status: s.status,
    interval: s.interval,
    quantity: s.quantity,
    nextDate: s.nextDate.toISOString(),
    discountPercent: s.discountPercent,
    productName: s.product.name,
    variantName: s.variant.name,
    slug: s.product.slug,
    image: "",
    price: s.variant.price,
  }));

  // Lấy ảnh sản phẩm
  const slugs = data.map((d) => d.slug);
  if (slugs.length) {
    const products = await prisma.product.findMany({
      where: { slug: { in: slugs } },
      select: { slug: true, images: true },
    });
    data.forEach((d) => {
      d.image = products.find((p) => p.slug === d.slug)?.images[0] ?? "";
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-extrabold">Giao định kỳ 🔄</h2>
        <p className="text-sm text-muted-foreground">
          Quản lý các gói tự động giao thức ăn cho bé cưng.
        </p>
      </div>

      {data.length === 0 ? (
        <EmptyState
          emoji="🔄"
          title="Chưa có gói định kỳ nào"
          description="Khi mua hàng, chọn 'Đăng ký giao định kỳ' để tiết kiệm 10% và không lo hết thức ăn."
          action={
            <Button asChild>
              <Link href="/dang-ky-dinh-ky">Tìm hiểu giao định kỳ</Link>
            </Button>
          }
        />
      ) : (
        <SubscriptionList subs={data} />
      )}
    </div>
  );
}
