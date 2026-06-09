import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toCardData } from "@/lib/product-helpers";
import { ProductGrid } from "@/components/product/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sản phẩm yêu thích" };

export default async function WishlistPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="container-app py-12">
        <EmptyState
          emoji="❤️"
          title="Đăng nhập để xem yêu thích"
          description="Lưu lại những sản phẩm bạn thích để mua sau nhé."
          action={
            <Button asChild>
              <Link href="/dang-nhap?callbackUrl=/yeu-thich">Đăng nhập</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const wishlist = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          brand: { select: { name: true, slug: true } },
          variants: { orderBy: { price: "asc" } },
        },
      },
    },
  });

  const cards = wishlist.map((w) => toCardData(w.product));
  const wishedIds = cards.map((c) => c.id);

  return (
    <div className="container-app py-8">
      <h1 className="mb-6 font-display text-2xl font-extrabold sm:text-3xl">
        Sản phẩm yêu thích ❤️
      </h1>

      {cards.length === 0 ? (
        <EmptyState
          emoji="💔"
          title="Chưa có sản phẩm yêu thích"
          description="Nhấn vào trái tim ở sản phẩm để lưu lại nhé."
          action={
            <Button asChild>
              <Link href="/san-pham">Khám phá sản phẩm</Link>
            </Button>
          }
        />
      ) : (
        <ProductGrid products={cards} wishedIds={wishedIds} />
      )}
    </div>
  );
}
