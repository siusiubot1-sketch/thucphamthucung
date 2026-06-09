import type { Metadata } from "next";
import { Suspense } from "react";
import type { LifeStage } from "@prisma/client";
import { getProducts, getBrands, type ProductFilter } from "@/lib/queries/catalog";
import { getWishlistIds } from "@/lib/actions/wishlist";
import { toCardData } from "@/lib/product-helpers";
import { ProductGrid } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";
import { Pagination } from "@/components/product/pagination";
import { SortSelect } from "@/components/product/sort-select";
import {
  FilterSidebar,
  FilterSheet,
  ActiveFilters,
} from "@/components/product/filter-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { SPECIES, NEEDS } from "@/lib/nav";
import Link from "next/link";

// Trang phụ thuộc searchParams -> render động
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sản phẩm",
  description: "Khám phá thức ăn, snack, vitamin & phụ kiện cho thú cưng.",
};

type SearchParams = Record<string, string | undefined>;

function buildFilter(sp: SearchParams): ProductFilter {
  return {
    q: sp.q,
    loai: sp.loai,
    nhuCau: sp["nhu-cau"],
    brand: sp.brand,
    stage: sp.stage as LifeStage | undefined,
    rating: sp.rating ? Number(sp.rating) : undefined,
    minPrice: sp["gia-min"] ? Number(sp["gia-min"]) : undefined,
    maxPrice: sp["gia-max"] ? Number(sp["gia-max"]) : undefined,
    weight: sp["can-nang"] ? Number(sp["can-nang"]) : undefined,
    sort: sp.sort as ProductFilter["sort"],
    page: sp.page ? Number(sp.page) : 1,
  };
}

function pageTitle(sp: SearchParams): string {
  if (sp.q) return `Kết quả cho "${sp.q}"`;
  const s = SPECIES.find((x) => x.slug === sp.loai);
  const n = NEEDS.find((x) => x.slug === sp["nhu-cau"]);
  if (s && n) return `${n.label} cho ${s.label}`;
  if (s) return `Sản phẩm cho ${s.label} ${s.emoji}`;
  if (n) return n.label;
  return "Tất cả sản phẩm";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const filter = buildFilter(searchParams);
  const [{ items, total, page, totalPages }, brands, wishedIds] =
    await Promise.all([getProducts(filter), getBrands(), getWishlistIds()]);

  const cards = items.map(toCardData);
  const activeCount = [
    searchParams.loai,
    searchParams["nhu-cau"],
    searchParams.brand,
    searchParams.stage,
    searchParams.rating,
    searchParams["gia-min"],
  ].filter(Boolean).length;

  return (
    <div className="container-app py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
          {pageTitle(searchParams)}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total} sản phẩm
        </p>
      </div>

      <div className="flex gap-8">
        <FilterSidebar brands={brands} />

        <div className="min-w-0 flex-1">
          {/* Thanh công cụ */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <FilterSheet brands={brands} activeCount={activeCount} />
            <div className="ml-auto">
              <SortSelect current={searchParams.sort} />
            </div>
          </div>

          <div className="mb-4">
            <ActiveFilters />
          </div>

          {cards.length === 0 ? (
            <EmptyState
              emoji="🔍"
              title="Không tìm thấy sản phẩm phù hợp"
              description="Thử bỏ bớt bộ lọc hoặc tìm với từ khoá khác nhé."
              action={
                <Button asChild variant="outline">
                  <Link href="/san-pham">Xoá bộ lọc</Link>
                </Button>
              }
            />
          ) : (
            <>
              <Suspense fallback={<ProductGridSkeleton />}>
                <ProductGrid products={cards} wishedIds={wishedIds} />
              </Suspense>
              <Pagination page={page} totalPages={totalPages} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
