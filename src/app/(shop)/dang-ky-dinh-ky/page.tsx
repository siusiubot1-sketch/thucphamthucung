import type { Metadata } from "next";
import Link from "next/link";
import { RefreshCw, PiggyBank, CalendarClock, PauseCircle, ArrowRight } from "lucide-react";
import { getBestSellers } from "@/lib/queries/catalog";
import { getWishlistIds } from "@/lib/actions/wishlist";
import { toCardData } from "@/lib/product-helpers";
import { ProductGrid } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Giao định kỳ — Tiết kiệm 10%",
  description: "Đăng ký giao thức ăn định kỳ cho thú cưng, tự động & tiết kiệm.",
};

const steps = [
  { icon: RefreshCw, title: "Chọn sản phẩm & chu kỳ", desc: "Thêm vào giỏ dạng định kỳ, chọn 2/4/6 tuần." },
  { icon: PiggyBank, title: "Tiết kiệm 10% mỗi đơn", desc: "Ưu đãi tự động áp cho mọi lần giao." },
  { icon: CalendarClock, title: "Giao đúng hẹn", desc: "Hệ thống tự đặt lại, không lo quên." },
  { icon: PauseCircle, title: "Linh hoạt", desc: "Tạm dừng, đổi chu kỳ hoặc huỷ bất cứ lúc nào." },
];

export default async function SubscriptionLandingPage() {
  const [best, wishedIds] = await Promise.all([
    getBestSellers(8),
    getWishlistIds(),
  ]);
  const cards = best.map(toCardData);

  return (
    <div className="container-app py-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-warm p-8 text-white shadow-soft-lg sm:p-14">
        <div className="pointer-events-none absolute -right-8 -top-12 text-[12rem] opacity-15">
          🔄
        </div>
        <div className="relative max-w-2xl">
          <Badge className="mb-4 bg-white/20 text-white">PawFood Auto 🐾</Badge>
          <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Giao thức ăn định kỳ — không bao giờ để bé cưng đói
          </h1>
          <p className="mt-4 text-white/90">
            Đăng ký một lần, chúng tôi tự động giao đều đặn mỗi 2, 4 hoặc 6 tuần.
            Tiết kiệm 10% mỗi đơn và linh hoạt thay đổi bất cứ lúc nào.
          </p>
          <Button asChild size="lg" className="mt-6 bg-white text-primary hover:bg-white/90">
            <Link href="/san-pham?nhu-cau=thuc-an-hat">
              Chọn sản phẩm định kỳ <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Cách hoạt động */}
      <section className="mt-12">
        <h2 className="text-center font-display text-2xl font-extrabold">
          Hoạt động thế nào?
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Card key={s.title} className="border-border/60 text-center">
              <CardContent className="flex flex-col items-center gap-2 p-6">
                <span className="grid size-14 place-items-center rounded-2xl bg-primary/12 text-primary">
                  <s.icon className="size-7" />
                </span>
                <span className="text-xs font-bold text-primary">Bước {i + 1}</span>
                <p className="font-display font-bold">{s.title}</p>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Gợi ý sản phẩm để đăng ký */}
      {cards.length > 0 && (
        <section className="mt-14">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-2xl font-extrabold">
              Sản phẩm phù hợp giao định kỳ
            </h2>
            <Button asChild variant="ghost">
              <Link href="/san-pham">
                Xem tất cả <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <ProductGrid products={cards} wishedIds={wishedIds} />
          <p className="mt-4 text-center text-sm text-muted-foreground">
            💡 Mở trang sản phẩm và chọn{" "}
            <span className="font-semibold text-primary">
              “Đăng ký giao định kỳ”
            </span>{" "}
            để bắt đầu.
          </p>
        </section>
      )}
    </div>
  );
}
