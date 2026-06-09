import { cn } from "@/lib/utils";

/** Khung xương loading có hiệu ứng quét sáng (shimmer). */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "skeleton-shimmer rounded-2xl bg-muted/70",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
