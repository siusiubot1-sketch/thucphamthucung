import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Hiển thị số sao (hỗ trợ nửa sao bằng cách tô nền). */
export function StarRating({
  value,
  size = 14,
  className,
  showValue = false,
  count,
}: {
  value: number;
  size?: number;
  className?: string;
  showValue?: boolean;
  count?: number;
}) {
  return (
    <div className={cn("inline-flex items-center gap-1", className)}>
      <div className="relative inline-flex">
        {/* Lớp nền xám */}
        <div className="flex text-muted-foreground/30">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} style={{ width: size, height: size }} fill="currentColor" stroke="none" />
          ))}
        </div>
        {/* Lớp vàng tô theo % */}
        <div
          className="absolute inset-0 flex overflow-hidden text-secondary"
          style={{ width: `${(value / 5) * 100}%` }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} style={{ width: size, height: size }} fill="currentColor" stroke="none" className="shrink-0" />
          ))}
        </div>
      </div>
      {showValue && (
        <span className="text-xs font-semibold text-foreground">
          {value.toFixed(1)}
        </span>
      )}
      {count !== undefined && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </div>
  );
}
