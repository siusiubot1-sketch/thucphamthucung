import Link from "next/link";
import {
  Truck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Search,
  Star,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PawMark } from "@/components/brand/logo";
import { SPECIES, NEEDS } from "@/lib/nav";
import {
  getFeaturedProducts,
  getBestSellers,
} from "@/lib/queries/catalog";
import { getWishlistIds } from "@/lib/actions/wishlist";
import { toCardData } from "@/lib/product-helpers";
import { ProductGrid } from "@/components/product/product-card";

// Lấy sản phẩm thật -> render động
export const dynamic = "force-dynamic";

const benefits = [
  {
    icon: Truck,
    title: "Miễn phí giao hàng",
    desc: "Cho đơn từ 300.000₫ tại nội thành.",
  },
  {
    icon: RefreshCw,
    title: "Giao định kỳ tiện lợi",
    desc: "Đặt 1 lần, nhận đều đặn, giảm thêm 10%.",
  },
  {
    icon: ShieldCheck,
    title: "Hàng chính hãng 100%",
    desc: "Cam kết nguồn gốc, đổi trả trong 7 ngày.",
  },
];

export default async function HomePage() {
  const [featured, bestSellers, wishedIds] = await Promise.all([
    getFeaturedProducts(8),
    getBestSellers(8),
    getWishlistIds(),
  ]);
  const featuredCards = featured.map(toCardData);
  const bestSellerCards = bestSellers.map(toCardData);

  return (
    <>
      {/* ===================== HERO ===================== */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-20 top-10 size-72 rounded-full bg-secondary/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 size-72 rounded-full bg-primary/15 blur-3xl" />

        <div className="container-app grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-up">
            <Badge variant="accent" className="mb-4 px-3 py-1">
              <Sparkles className="size-3.5" /> Mới 2026 • Giao định kỳ thông minh
            </Badge>
            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Bữa ăn ngon lành cho{" "}
              <span className="text-gradient">bé cưng</span> của bạn 🐾
            </h1>
            <p className="mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
              Thức ăn, snack, vitamin & phụ kiện chính hãng cho chó, mèo,
              hamster, chim, cá. Gợi ý khẩu phần theo từng bé, giao tận nơi.
            </p>

            {/* Thanh tìm kiếm hero */}
            <form
              action="/san-pham"
              className="relative mt-7 max-w-md"
            >
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="q"
                placeholder="Bạn đang tìm gì cho bé cưng?"
                className="h-14 rounded-full pl-12 pr-32 text-base shadow-soft"
              />
              <Button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2"
                variant="gradient"
              >
                Tìm kiếm
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Star className="size-4 fill-secondary text-secondary" />
                <strong className="text-foreground">4.9/5</strong> từ 12.000+ đánh giá
              </span>
              <span className="flex items-center gap-1.5">
                <PawMark className="size-4 text-primary" />
                30.000+ thú cưng tin dùng
              </span>
            </div>
          </div>

          {/* Khối ảnh hero dễ thương */}
          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="relative mx-auto aspect-square max-w-md rounded-[2.5rem] bg-gradient-soft p-2 shadow-soft-lg">
              <div
                className="size-full rounded-[2rem] bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=900&q=80)",
                }}
              />
              {/* Thẻ nổi glass */}
              <div className="glass-card absolute -left-4 top-10 flex items-center gap-3 rounded-2xl p-3 animate-float">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/15 text-xl">
                  🦴
                </span>
                <div className="text-sm">
                  <p className="font-bold">Khẩu phần chuẩn</p>
                  <p className="text-muted-foreground">Theo cân nặng bé</p>
                </div>
              </div>
              <div className="glass-card absolute -right-3 bottom-12 flex items-center gap-3 rounded-2xl p-3 animate-float [animation-delay:1s]">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary/20 text-xl">
                  🔄
                </span>
                <div className="text-sm">
                  <p className="font-bold">Giảm 10%</p>
                  <p className="text-muted-foreground">Khi giao định kỳ</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== LỢI ÍCH ===================== */}
      <section className="container-app">
        <div className="grid gap-4 sm:grid-cols-3">
          {benefits.map((b) => (
            <Card
              key={b.title}
              className="border-border/60 transition-all hover:-translate-y-1 hover:shadow-soft-lg"
            >
              <CardContent className="flex items-center gap-4 p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/12 text-primary">
                  <b.icon className="size-6" />
                </span>
                <div>
                  <p className="font-display font-bold">{b.title}</p>
                  <p className="text-sm text-muted-foreground">{b.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ===================== MUA THEO LOÀI ===================== */}
      <section className="container-app mt-16">
        <SectionHeading
          eyebrow="Mua theo loài"
          title="Bé nhà bạn là ai? 🐾"
          subtitle="Chọn loài để xem thức ăn & phụ kiện phù hợp nhất."
        />
        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SPECIES.map((s, i) => (
            <Link
              key={s.slug}
              href={`/san-pham?loai=${s.slug}`}
              className="group animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <Card className="overflow-hidden border-border/60 text-center transition-all hover:-translate-y-1.5 hover:shadow-soft-lg">
                <CardContent className="flex flex-col items-center gap-2 p-6">
                  <span className="grid size-16 place-items-center rounded-3xl bg-gradient-soft text-4xl transition-transform group-hover:scale-110 group-hover:-rotate-6">
                    {s.emoji}
                  </span>
                  <p className="font-display font-bold">{s.label}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    Khám phá <ArrowRight className="size-3" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* ===================== SẢN PHẨM NỔI BẬT ===================== */}
      {featuredCards.length > 0 && (
        <section className="container-app mt-16">
          <div className="mb-7 flex items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Được yêu thích"
              title="Sản phẩm nổi bật ✨"
            />
            <Button asChild variant="ghost" className="shrink-0">
              <Link href="/san-pham">
                Xem tất cả <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <ProductGrid products={featuredCards} wishedIds={wishedIds} />
        </section>
      )}

      {/* ===================== BÁN CHẠY ===================== */}
      {bestSellerCards.length > 0 && (
        <section className="container-app mt-16">
          <div className="mb-7 flex items-end justify-between gap-4">
            <SectionHeading eyebrow="Top doanh số" title="Bán chạy nhất 🔥" />
            <Button asChild variant="ghost" className="shrink-0">
              <Link href="/san-pham?sort=ban-chay">
                Xem tất cả <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <ProductGrid products={bestSellerCards} wishedIds={wishedIds} />
        </section>
      )}

      {/* ===================== MUA THEO NHU CẦU ===================== */}
      <section className="container-app mt-16">
        <SectionHeading
          eyebrow="Mua theo nhu cầu"
          title="Bạn cần gì hôm nay?"
        />
        <div className="mt-7 flex flex-wrap gap-3">
          {NEEDS.map((n) => (
            <Link
              key={n.slug}
              href={`/san-pham?nhu-cau=${n.slug}`}
              className="chip border border-border bg-card px-5 py-3 text-base shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
            >
              <n.icon className="size-5" />
              {n.label}
            </Link>
          ))}
        </div>
      </section>

      {/* ===================== BANNER SUBSCRIPTION ===================== */}
      <section className="container-app mt-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-warm p-8 text-white shadow-soft-lg sm:p-12">
          <div className="pointer-events-none absolute -right-6 -top-10 text-[10rem] opacity-20">
            🔄
          </div>
          <div className="relative max-w-xl">
            <Badge className="mb-3 bg-white/20 text-white">Tiết kiệm hơn</Badge>
            <h3 className="font-display text-2xl font-extrabold sm:text-3xl">
              Đăng ký giao thức ăn định kỳ — không lo hết hạt giữa tháng
            </h3>
            <p className="mt-3 text-white/90">
              Chọn sản phẩm & chu kỳ 2/4/6 tuần. Chúng tôi tự động giao đúng hẹn,
              bạn được giảm thêm 10% và có thể tạm dừng bất cứ lúc nào.
            </p>
            <Button
              asChild
              size="lg"
              className="mt-6 bg-white text-primary hover:bg-white/90"
            >
              <Link href="/dang-ky-dinh-ky">
                Tìm hiểu giao định kỳ <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===================== CTA CUỐI ===================== */}
      <section className="container-app mt-16 text-center">
        <div className="mx-auto max-w-lg">
          <span className="text-5xl">🐶🐱</span>
          <h3 className="mt-4 font-display text-2xl font-extrabold">
            Tạo hồ sơ thú cưng để nhận gợi ý riêng
          </h3>
          <p className="mt-2 text-muted-foreground">
            Cho chúng tôi biết về bé cưng (loài, tuổi, cân nặng) — PawFood sẽ gợi
            ý sản phẩm & khẩu phần phù hợp nhất.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="gradient">
              <Link href="/dang-ky">Bắt đầu miễn phí</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/san-pham">Xem sản phẩm</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-semibold uppercase tracking-wide text-primary">
        {eyebrow}
      </span>
      <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
