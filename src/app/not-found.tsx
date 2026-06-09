import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-gradient-soft px-5 text-center">
      <div>
        <p className="text-7xl">🐾</p>
        <h1 className="mt-4 font-display text-5xl font-extrabold text-gradient">404</h1>
        <p className="mt-2 text-lg font-semibold">Oops! Không tìm thấy trang</p>
        <p className="mt-1 text-muted-foreground">
          Có vẻ bé cưng đã tha mất trang này đi đâu rồi 🐶
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild variant="gradient">
            <Link href="/">Về trang chủ</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/san-pham">Xem sản phẩm</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
