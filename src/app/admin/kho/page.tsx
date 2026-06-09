import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StockEditor } from "@/components/admin/stock-editor";
import { formatVND } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const variants = await prisma.productVariant.findMany({
    orderBy: { stock: "asc" },
    include: { product: { select: { name: true, images: true } } },
  });

  const lowCount = variants.filter((v) => v.stock <= 10).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Quản lý kho</h1>
        <p className="text-sm text-muted-foreground">
          {variants.length} biến thể • {lowCount} sắp hết hàng
        </p>
      </div>

      <Card className="overflow-hidden border-border/60">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border/60 bg-muted/30 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Sản phẩm</th>
                  <th className="p-4 font-medium">SKU</th>
                  <th className="p-4 font-medium">Giá</th>
                  <th className="p-4 font-medium">Trạng thái</th>
                  <th className="p-4 font-medium">Tồn kho</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => (
                  <tr key={v.id} className="border-b border-border/40 last:border-0">
                    <td className="p-4">
                      <p className="line-clamp-1 font-medium">{v.product.name}</p>
                      <p className="text-xs text-muted-foreground">{v.name}</p>
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">{v.sku}</td>
                    <td className="p-4">{formatVND(v.price)}</td>
                    <td className="p-4">
                      {v.stock === 0 ? (
                        <Badge variant="destructive">Hết hàng</Badge>
                      ) : v.stock <= 10 ? (
                        <Badge variant="accent">Sắp hết</Badge>
                      ) : (
                        <Badge variant="success">Còn hàng</Badge>
                      )}
                    </td>
                    <td className="p-4">
                      <StockEditor variantId={v.id} stock={v.stock} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
