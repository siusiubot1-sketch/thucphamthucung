import Link from "next/link";
import { cn } from "@/lib/utils";

/** Icon dấu chân (paw) dễ thương — dùng lại nhiều nơi. */
export function PawMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={cn("size-6", className)}
      aria-hidden
    >
      <ellipse cx="16" cy="14" rx="4.2" ry="5.4" fill="currentColor" />
      <ellipse cx="32" cy="14" rx="4.2" ry="5.4" fill="currentColor" />
      <ellipse cx="8.5" cy="23" rx="3.8" ry="4.8" fill="currentColor" />
      <ellipse cx="39.5" cy="23" rx="3.8" ry="4.8" fill="currentColor" />
      <path
        d="M24 22c5.5 0 10 4 10 9 0 4.2-3.4 6.5-7 6.5-1.6 0-2.2-.6-3-.6s-1.4.6-3 .6c-3.6 0-7-2.3-7-6.5 0-5 4.5-9 10-9Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Logo thương hiệu: paw trong khối gradient bo tròn + chữ. */
export function Logo({
  className,
  withText = true,
}: {
  className?: string;
  withText?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="PawFood — trang chủ"
    >
      <span className="grid size-10 place-items-center rounded-2xl bg-gradient-warm text-white shadow-soft transition-transform group-hover:-rotate-6 group-hover:scale-105">
        <PawMark className="size-5" />
      </span>
      {withText && (
        <span className="font-display text-xl font-extrabold tracking-tight">
          Paw<span className="text-primary">Food</span>
        </span>
      )}
    </Link>
  );
}
