import { cn } from "@/lib/utils";

/** Trạng thái rỗng dễ thương với emoji thú cưng. */
export function EmptyState({
  emoji = "🐾",
  title,
  description,
  action,
  className,
}: {
  emoji?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center",
        className,
      )}
    >
      <span className="mb-3 grid size-20 place-items-center rounded-full bg-card text-4xl shadow-soft">
        {emoji}
      </span>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
