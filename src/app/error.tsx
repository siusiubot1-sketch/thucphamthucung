"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <p className="text-7xl">😿</p>
        <h1 className="mt-4 font-display text-2xl font-extrabold">
          Đã có lỗi xảy ra
        </h1>
        <p className="mt-1 max-w-md text-muted-foreground">
          Xin lỗi vì sự bất tiện. Bạn thử tải lại trang nhé. Nếu lỗi vẫn tiếp
          diễn, có thể do chưa kết nối cơ sở dữ liệu.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset} variant="gradient">
            Thử lại
          </Button>
          <Button asChild variant="outline">
            <a href="/">Về trang chủ</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
