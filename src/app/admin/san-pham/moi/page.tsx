import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, type: true } }),
  ]);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Thêm sản phẩm mới</h1>
      <ProductForm brands={brands} categories={categories} />
    </div>
  );
}
