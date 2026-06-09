import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import { EmptyState } from "@/components/ui/empty-state";
import { formatVND, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q;
  const where: Prisma.ProductWhereInput = q
    ? { name: { contains: q, mode: "insensitive" } }
    : {};

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      brand: { select: { name: true } },
      variants: { select: { price: true, stock: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Sản phẩm</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} sản phẩm
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/san-pham/moi">
            <Plus className="size-4" /> Thêm sản phẩm
          </Link>
        </Button>
      </div>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          defaultValue={q}
          placeholder="Tìm sản phẩm…"
          className="rounded-full pl-11"
        />
      </form>

      {products.length === 0 ? (
        <EmptyState emoji="📦" title="Chưa có sản phẩm" />
      ) : (
        <Card className="overflow-hidden border-border/60">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border/60 bg-muted/30 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="p-4 font-medium">Sản phẩm</th>
                    <th className="p-4 font-medium">Giá từ</th>
                    <th className="p-4 font-medium">Tồn kho</th>
                    <th className="p-4 font-medium">Đã bán</th>
                    <th className="p-4 text-right font-medium">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const minPrice = Math.min(...p.variants.map((v) => v.price));
                    const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                    return (
                      <tr key={p.id} className="border-b border-border/40 last:border-0">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-muted/40">
                              {p.images[0] && (
                                <Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="line-clamp-1 font-medium">{p.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {p.brand?.name ?? "—"}
                                {p.isFeatured && " • ⭐ Nổi bật"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">{formatVND(minPrice)}</td>
                        <td className="p-4">
                          <Badge variant={totalStock <= 10 ? "destructive" : "outline"}>
                            {totalStock}
                          </Badge>
                        </td>
                        <td className="p-4 text-muted-foreground">
                          {formatNumber(p.soldCount)}
                        </td>
                        <td className="p-4">
                          <ProductRowActions id={p.id} isActive={p.isActive} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
