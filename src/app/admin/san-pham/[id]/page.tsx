import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const [product, brands, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
      include: { categories: { select: { id: true } }, variants: { orderBy: { price: "asc" } } },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, type: true } }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Sửa sản phẩm</h1>
      <ProductForm
        brands={brands}
        categories={categories}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          ingredients: product.ingredients,
          feedingGuide: product.feedingGuide,
          nutrition: (product.nutrition ?? {}) as Record<string, string>,
          brandId: product.brandId,
          categoryIds: product.categories.map((c) => c.id),
          species: product.species,
          lifeStage: product.lifeStage,
          images: product.images,
          minWeight: product.minWeight,
          maxWeight: product.maxWeight,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          variants: product.variants.map((v) => ({
            id: v.id,
            name: v.name,
            sku: v.sku,
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            stock: v.stock,
            weightGram: v.weightGram,
            flavor: v.flavor,
            kcalPer100g: v.kcalPer100g,
          })),
        }}
      />
    </div>
  );
}
