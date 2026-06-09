import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Leaf,
} from "lucide-react";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/queries/catalog";
import { getWishlistIds } from "@/lib/actions/wishlist";
import { toCardData } from "@/lib/product-helpers";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductGrid } from "@/components/product/product-card";
import { WishlistButton } from "@/components/product/wishlist-button";
import { StarRating } from "@/components/product/star-rating";
import { ReviewsSection } from "@/components/product/reviews-section";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Không tìm thấy sản phẩm" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: { images: product.images.slice(0, 1) },
  };
}

const trustBadges = [
  { icon: Truck, label: "Giao nhanh 2h nội thành" },
  { icon: ShieldCheck, label: "Chính hãng 100%" },
  { icon: RotateCcw, label: "Đổi trả trong 7 ngày" },
];

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProductBySlug(params.slug);
  if (!product || !product.isActive) notFound();

  const [related, wishedIds] = await Promise.all([
    getRelatedProducts(product.id, product.species),
    getWishlistIds(),
  ]);
  const relatedCards = related.map(toCardData);
  const nutrition = (product.nutrition ?? {}) as Record<string, string>;
  const nutritionEntries = Object.entries(nutrition);

  return (
    <div className="container-app py-6">
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/san-pham" className="hover:text-primary">
          Sản phẩm
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="line-clamp-1 text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.images} alt={product.name} />

        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              {product.brand && (
                <Link
                  href={`/san-pham?brand=${product.brand.slug}`}
                  className="text-sm font-semibold text-primary"
                >
                  {product.brand.name}
                </Link>
              )}
              <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                {product.name}
              </h1>
            </div>
            <WishlistButton
              productId={product.id}
              initialWished={wishedIds.includes(product.id)}
              className="size-11 shrink-0"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <StarRating
              value={product.rating}
              showValue
              count={product.reviewCount}
              size={16}
            />
            <span className="text-sm text-muted-foreground">
              Đã bán {formatNumber(product.soldCount)}
            </span>
          </div>

          <div className="my-5 h-px bg-border" />

          <PurchasePanel
            productId={product.id}
            productName={product.name}
            slug={product.slug}
            image={product.images[0] ?? ""}
            variants={product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              stock: v.stock,
              flavor: v.flavor,
            }))}
          />

          <div className="mt-6 grid grid-cols-3 gap-2">
            {trustBadges.map((b) => (
              <div
                key={b.label}
                className="flex flex-col items-center gap-1.5 rounded-2xl bg-muted/40 p-3 text-center"
              >
                <b.icon className="size-5 text-primary" />
                <span className="text-xs text-muted-foreground">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Thông tin chi tiết: mô tả / dinh dưỡng / khẩu phần / đánh giá */}
      <div className="mt-12">
        <Tabs defaultValue="mo-ta">
          <TabsList className="flex-wrap">
            <TabsTrigger value="mo-ta">Mô tả</TabsTrigger>
            <TabsTrigger value="dinh-duong">Thành phần & dinh dưỡng</TabsTrigger>
            <TabsTrigger value="khau-phan">Hướng dẫn khẩu phần</TabsTrigger>
            <TabsTrigger value="danh-gia">
              Đánh giá ({product.reviewCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mo-ta" className="max-w-3xl">
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </TabsContent>

          <TabsContent value="dinh-duong" className="max-w-3xl space-y-6">
            {product.ingredients && (
              <div>
                <h3 className="mb-2 flex items-center gap-2 font-display font-bold">
                  <Leaf className="size-4 text-success" /> Thành phần
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {product.ingredients}
                </p>
              </div>
            )}
            {nutritionEntries.length > 0 && (
              <div>
                <h3 className="mb-3 font-display font-bold">Bảng dinh dưỡng</h3>
                <div className="overflow-hidden rounded-2xl border border-border">
                  {nutritionEntries.map(([k, v], i) => (
                    <div
                      key={k}
                      className={`flex items-center justify-between px-4 py-3 text-sm ${
                        i % 2 === 0 ? "bg-muted/30" : "bg-card"
                      }`}
                    >
                      <span className="text-muted-foreground">{k}</span>
                      <span className="font-semibold">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="khau-phan" className="max-w-3xl">
            <div className="rounded-2xl bg-accent/20 p-5">
              <h3 className="mb-2 font-display font-bold">
                🍽️ Hướng dẫn khẩu phần
              </h3>
              <p className="leading-relaxed text-muted-foreground">
                {product.feedingGuide ??
                  "Cho ăn theo khuyến nghị trên bao bì, điều chỉnh theo cân nặng & mức vận động của thú cưng."}
              </p>
              <Link
                href="/tai-khoan/thu-cung"
                className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
              >
                → Tạo hồ sơ thú cưng để nhận gợi ý khẩu phần chính xác
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="danh-gia" className="max-w-3xl">
            <ReviewsSection
              rating={product.rating}
              reviewCount={product.reviewCount}
              reviews={product.reviews.map((r) => ({
                id: r.id,
                rating: r.rating,
                content: r.content,
                images: r.images,
                verified: r.verified,
                userName: r.user.name ?? "Khách hàng",
                userImage: r.user.image,
                createdAt: r.createdAt.toISOString(),
              }))}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Thường mua kèm */}
      {relatedCards.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 font-display text-xl font-extrabold sm:text-2xl">
            Thường mua kèm 🛍️
          </h2>
          <ProductGrid products={relatedCards} wishedIds={wishedIds} />
        </section>
      )}
    </div>
  );
}
